# React + TypeScript + Apollo Client + Redux Toolkit

A comprehensive demonstration of integrating Apollo Client with REST APIs, GraphQL, WebSocket subscriptions, Redux Toolkit, and styled-components in a modern TypeScript React application.

## Features

- **React 18** with **TypeScript** for type-safe development
- **Apollo Client 4.0** with custom REST Link for REST API integration
- **GraphQL Subscriptions** with WebSocket support (GraphQLWsLink)
- **Redux Toolkit** for global state management
- **styled-components** for CSS-in-JS styling
- **Multiple data fetching patterns** - Apollo REST, GraphQL, Subscriptions
- Professional error handling with ErrorLink and Error Boundaries
- **Free public APIs integration**:
  - Google Books API (REST)
  - Rick and Morty API (GraphQL)
  - Hasura Demo API (GraphQL + Subscriptions)

## Tech Stack

### Core

- **React 18.3** - UI library
- **TypeScript 5.6** - Type safety
- **Vite 6.0** - Fast build tool and dev server

### Data Fetching & State

- **@apollo/client 4.0.11** - GraphQL/REST data fetching
- **graphql-ws 6.0** - WebSocket subscriptions
- **Redux Toolkit 2.5** - State management
- **axios 1.7** - HTTP client

### Styling

- **styled-components 6.1** - CSS-in-JS
- **@types/styled-components** - TypeScript definitions

### APIs

- **Google Books API** - Free REST API for book data
- **Rick and Morty GraphQL API** - Free GraphQL API
- **Hasura Demo API** - Free GraphQL with real-time subscriptions

## Project Structure

```
rest_api_in_apollo_client/
├── src/
│   ├── apollo/                      # Apollo Client configuration
│   │   ├── apolloClient.ts          # Client setup with REST, GraphQL, WS links
│   │   ├── queries.ts               # GraphQL queries (REST & GraphQL)
│   │   └── subscriptions.ts         # GraphQL subscription queries
│   │
│   ├── redux/                       # Redux state management
│   │   ├── store.ts                 # Store configuration
│   │   ├── hooks.ts                 # Typed hooks (useAppDispatch, useAppSelector)
│   │   └── slices/
│   │       └── booksSlice.ts        # Books state slice
│   │
│   ├── customQuery/                 # Custom query hooks
│   │   ├── customQuery.ts           # useCustomQuery hook
│   │   └── interface.ts             # TypeScript interfaces
│   │
│   ├── providers/                   # Context providers
│   │   └── AppProviders.tsx         # Combined Apollo + Redux providers
│   │
│   ├── components/                  # React components
│   │   ├── ErrorBoundary.tsx        # Error boundary component
│   │   ├── BookSearch.tsx           # Apollo REST Link demo (styled-components)
│   │   ├── RickAndMortyApi.tsx      # GraphQL query demo (styled-components)
│   │   └── SubscriptionDemo.tsx     # WebSocket subscription demo (styled-components)
│   │
│   ├── App.tsx                      # Main app with tab navigation
│   ├── App.css                      # App-level styles
│   ├── main.tsx                     # Application entry point
│   └── index.css                    # Global styles
│
├── public/                          # Static assets
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
├── vite.config.ts                   # Vite configuration
└── README.md                        # Project documentation
```

## Setup and Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/chibuike07/rest_api_in_apollo_client.git
   cd rest_api_in_apollo_client
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

4. **Update `.env` file** (optional for subscriptions)

   ```env
   # For Rick and Morty API (default - no subscriptions)
   VITE_PUBLIC_DB_URL=https://rickandmortyapi.com/graphql

   # For Hasura Demo with Subscriptions
   VITE_PUBLIC_DB_URL=https://hasura.io/learn/graphql
   VITE_WS_URL=wss://hasura.io/learn/graphql
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Open in browser**
   Navigate to `http://localhost:5173`

## Key Architecture Concepts

### 1. Apollo Client with Multiple Link Types

The Apollo Client is configured with three link types for different use cases:

```typescript
// Custom REST Link for Google Books API
const restLink = new ApolloLink((operation) => {
  // Routes SearchBooks and GetBookById operations to Google Books API
  // Uses axios for HTTP requests
});

// HTTP Link for GraphQL queries
const graphQLLink = new HttpLink({
  uri: import.meta.env.VITE_PUBLIC_DB_URL,
});

// WebSocket Link for subscriptions
const wsLink = new GraphQLWsLink(
  createClient({
    url: import.meta.env.VITE_WS_URL,
  })
);

// Router Link - Routes operations based on type
const routerLink = new ApolloLink((operation, forward) => {
  const isSubscription = /* check operation type */;
  const isRest = operation.getContext().clientType === "rest";

  return isSubscription ? wsLink :
         isRest ? restLink :
         graphQLLink;
});
```

### 2. GraphQL Queries for REST Endpoints

Normal GraphQL syntax without `@rest` directive:

```typescript
export const SEARCH_BOOKS = gql`
  query SearchBooks($query: String!) {
    books(q: $query) {
      kind
      totalItems
      items {
        id
        volumeInfo {
          title
          authors
          imageLinks {
            thumbnail
          }
        }
      }
    }
  }
`;

// Usage with context routing
useQuery(SEARCH_BOOKS, {
  variables: { query: "typescript" },
  context: { clientType: "rest" }, // Routes to REST link
});
```

### 3. GraphQL Subscriptions with WebSocket

Real-time data updates using subscriptions:

```typescript
export const NEW_TODOS_SUBSCRIPTION = gql`
  subscription NewTodos {
    todos(order_by: { created_at: desc }, limit: 10) {
      id
      title
      is_completed
      created_at
      user {
        name
      }
    }
  }
`;

// Usage in component
const { data, loading, error } = useSubscription(NEW_TODOS_SUBSCRIPTION);
```

### 4. Redux Toolkit Integration

Centralized state management:

```typescript
const booksSlice = createSlice({
  name: "books",
  initialState: {
    books: [],
    selectedBook: null,
    loading: false,
    error: null,
    searchQuery: "",
  },
  reducers: {
    setBooks: (state, action: PayloadAction<Book[]>) => {
      state.books = action.payload;
    },
    // ... other reducers
  },
});
```

### 5. Styled Components Architecture

CSS-in-JS for component-scoped styling:

```typescript
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const SearchButton = styled.button<{ disabled?: boolean }>`
  background-color: ${(props) => (props.disabled ? "#ccc" : "#1976d2")};
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};

  &:hover:not(:disabled) {
    background-color: #1565c0;
  }
`;
```

### 6. Custom Query Hook

Reusable hook for Apollo queries:

```typescript
export const useCustomQuery = ({
  apolloFunc,
  variables,
  skip,
  context,
  onSuccess,
  onError,
}: IUseCustomQuery) => {
  const { data, error, loading } = useQuery(apolloFunc, {
    variables,
    skip,
    context,
    fetchPolicy: "cache-and-network",
  });

  // Handle success and error callbacks
  // ...
};
```

## Component Usage Examples

### BookSearch Component (Apollo REST)

Demonstrates Apollo Client with REST API integration using custom context routing.

```typescript
const { loading, error } = useCustomQuery({
  apolloFunc: SEARCH_BOOKS,
  variables: { query: searchQuery },
  context: { clientType: "rest" }, // Routes to REST link
  onSuccess: (data) => {
    dispatch(setBooks(data.books.items));
  },
});
```

### RickAndMortyApi Component (GraphQL)

Demonstrates standard GraphQL queries with filtering and pagination.

```typescript
const { loading, error, data } = useQuery(GET_ALL_CHARACTERS, {
  variables: {
    page: currentPage,
    name: searchName,
    gender: searchGender,
  },
});
```

### SubscriptionDemo Component (WebSocket)

Demonstrates real-time updates using GraphQL subscriptions.

```typescript
const { data, loading, error } = useSubscription(NEW_TODOS_SUBSCRIPTION);

useEffect(() => {
  if (data?.todos) {
    setMessages(data.todos);
  }
}, [data]);
```

## API Integration Details

### 1. Google Books API (REST)

- **Endpoint**: `https://www.googleapis.com/books/v1/volumes`
- **Authentication**: None required
- **Usage**: Book search and retrieval
- **Routing**: Via custom REST link with operation name detection

### 2. Rick and Morty API (GraphQL)

- **Endpoint**: `https://rickandmortyapi.com/graphql`
- **Authentication**: None required
- **Features**: Character search, filtering by gender, pagination
- **Routing**: Via HTTP link for standard GraphQL

### 3. Hasura Demo API (GraphQL + Subscriptions)

- **HTTP**: `https://hasura.io/learn/graphql`
- **WebSocket**: `wss://hasura.io/learn/graphql`
- **Authentication**: None required
- **Features**: Real-time todos, online users
- **Routing**: Via WebSocket link for subscriptions

## Available Scripts

```bash
# Development
npm run dev          # Start Vite dev server (http://localhost:5173)

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# GraphQL API URL (HTTP)
VITE_PUBLIC_DB_URL=https://hasura.io/learn/graphql

# WebSocket URL for subscriptions
VITE_WS_URL=wss://hasura.io/learn/graphql
```

## Styling Approach

The project uses **styled-components** for all component styling:

- **No CSS files** - All styles are co-located with components
- **Type-safe props** - TypeScript support for styled component props
- **Dynamic theming** - Styles based on component state
- **Keyframe animations** - Smooth transitions and effects
- **Responsive design** - Mobile-first approach

## Error Handling

Multiple layers of error handling:

1. **ErrorLink** - Apollo Client level error handling
2. **Error Boundaries** - React component tree error catching
3. **Try-Catch** - Async operation error handling
4. **Redux Error State** - Centralized error state management

## Learning Resources

- [Apollo Client Documentation](https://www.apollographql.com/docs/react/)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [styled-components Documentation](https://styled-components.com/)
- [GraphQL Subscriptions](https://www.apollographql.com/docs/react/data/subscriptions/)
- [Hasura Documentation](https://hasura.io/docs/)

## Deployment

### Build for Production

```bash
npm run build
```

The `dist/` folder will contain the production-ready files.

### Deploy to Vercel/Netlify

1. Connect your repository
2. Set environment variables in deployment settings
3. Deploy automatically on push to main branch

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

---

**Built with using:**

- React ^19.2.0 + TypeScript
- Apollo Client with REST Link
- GraphQL Subscriptions (graphql-ws)
- Redux Toolkit
- styled-components
- Vite

### Deployment URL:

[Multiple_routers_application](https://chibuike07.github.io/rest_api_in_apollo_client)

**Author**: [chibuike07](https://github.com/chibuike07)

**Repository**: [rest_api_in_apollo_client](https://github.com/chibuike07/rest_api_in_apollo_client)
