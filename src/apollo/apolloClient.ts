import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  HttpLink,
  InMemoryCache,
  ServerError,
} from "@apollo/client";
import { ErrorLink } from "@apollo/client/link/error";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition, Observable } from "@apollo/client/utilities";
// import { RestLink } from "apollo-link-rest";
import axios, { type AxiosResponse } from "axios";
import {
  OperationTypeNode,
  type DefinitionNode,
  type OperationDefinitionNode,
} from "graphql";
import { createClient } from "graphql-ws";

// Error handling link

const isOperationDefinition = (
  node: DefinitionNode
): node is OperationDefinitionNode => node.kind === "OperationDefinition";

/* This `errorLink` is an instance of `ErrorLink` from Apollo Client. It is used for error handling in
GraphQL operations. */
const errorLink = new ErrorLink(({ error, operation }) => {
  operation.query.definitions.forEach(async (def) => {
    const verifyOperationDefinition = isOperationDefinition(def);

    /* This code snippet is checking if an error occurred during a GraphQL operation that is a mutation.
Here's a breakdown of the conditions being checked: */
    const checkForMutationOperation =
      CombinedGraphQLErrors.is(error) &&
      verifyOperationDefinition &&
      def.operation === OperationTypeNode.MUTATION;

    if (checkForMutationOperation) {
      error.errors.forEach(async ({ message }: { message: string }) => {
        return console.warn("GraphQL mutation error:", message);
      });
    } else if (
      ServerError.is(error) &&
      verifyOperationDefinition &&
      def?.operation === OperationTypeNode.MUTATION
    ) {
      return console.warn("GraphQL mutation server error:", error.message);
    } else if (error) {
      console.warn("Failed to connections", error.message);
    }
  });
});

// Custom REST Link for Google Books API
// Handles book search and retrieval via REST endpoints
// Routes based on operation name (SearchBooks, GetBookById)
const restLink = new ApolloLink((operation) => {
  return new Observable((observer) => {
    const { query: searchQuery, id: bookId } = operation.variables;
    const operationName = operation.operationName;
    let endpoint = "";
    const headers = {
      "Content-Type": "application/json",
    };

    // Google Books API endpoints
    if (operationName === "SearchBooks") {
      endpoint = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
        searchQuery
      )}&maxResults=10`;
    } else if (operationName === "GetBookById") {
      endpoint = `https://www.googleapis.com/books/v1/volumes/${bookId}`;
    } else {
      observer.error(
        new Error(
          `Unsupported operation: ${operationName}. REST link only supports SearchBooks and GetBookById.`
        )
      );
      return;
    }

    axios
      .get(endpoint, { headers })
      .then((response: AxiosResponse) => {
        const transformedData =
          operationName === "SearchBooks"
            ? { books: response.data }
            : { book: response.data };

        observer.next({ data: transformedData });
        observer.complete();
      })
      .catch((err) => {
        console.error(`Error fetching ${operationName}:`, err);
        observer.error(err);
      });
  });
});

// HTTP Link for regular GraphQL queries
const graphQLLink = new HttpLink({
  uri: import.meta.env.VITE_PUBLIC_DB_URL,
  credentials: "include",
});

// WebSocket Link for subscriptions

const wsLink = new GraphQLWsLink(
  createClient({
    url: import.meta.env.VITE_WS_URL || "ws://localhost:4000/graphql",
    connectionParams: {
      reconnect: true,
    },
    retryAttempts: 5,
    shouldRetry: () => true,
  })
);

// Split link routing (nested):
// 1. First split: Check if operation is a subscription
//    - Subscriptions → WebSocket Link
//    - Non-subscriptions → Continue to next split
// 2. Second split: Check if query has @rest directive
//    - @rest directive → REST Link (Google Books API)
//    - Regular GraphQL → HTTP Link (GraphQL server)

// const httpOrRestLink = split(
//   ({ query }) => {
//     const queryString = query.loc?.source.body || "";
//     return queryString.includes("@rest");
//   },
//   restLink as unknown as ApolloLink,
//   graphQLLink
// );

// const splitLink = split(
//   ({ query }) => {
//     const definition = getMainDefinition(query);
//     return (
//       definition.kind === "OperationDefinition" &&
//       definition.operation === "subscription"
//     );
//   },
//   wsLink,
//   httpOrRestLink
// );

const routerLink = new ApolloLink((operation, forward) => {
  const definitions = getMainDefinition(operation.query);
  const isSubscription =
    definitions.kind === "OperationDefinition" &&
    definitions.operation === OperationTypeNode.SUBSCRIPTION;

  const isRest = operation.getContext().clientType === "rest";

  const selectedLink = isSubscription
    ? wsLink
    : isRest
    ? restLink
    : graphQLLink;

  const result = selectedLink.request(operation, forward);

  if (result) {
    return result;
  }

  return new Observable((observer) => {
    observer.error(new Error("No result from selected link"));
  });
});

// Create Apollo Client
const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, routerLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "cache-and-network",
      errorPolicy: "all",
    },
    query: {
      fetchPolicy: "network-only",
      errorPolicy: "all",
    },
    mutate: {
      errorPolicy: "all",
    },
  },
});

export default apolloClient;
