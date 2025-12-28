# Apollo Subscriptions Integration Guide

## Overview

Apollo Subscriptions have been integrated into the project to demonstrate real-time data capabilities using WebSocket connections. This allows the application to receive live updates from a GraphQL server.

## What Was Added

### 1. Dependencies

- **graphql-ws**: Modern WebSocket client for GraphQL subscriptions

### 2. Apollo Client Configuration

#### WebSocket Link

```typescript
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";

const wsLink = new GraphQLWsLink(
  createClient({
    url: "wss://your-graphql-api.com/graphql",
    connectionParams: {
      reconnect: true,
    },
  })
);
```

#### Split Link

Routes queries/mutations to HTTP and subscriptions to WebSocket:

```typescript
import { split } from "@apollo/client";
import { getMainDefinition } from "@apollo/client/utilities";

const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === "OperationDefinition" &&
      definition.operation === "subscription"
    );
  },
  wsLink, // Use WebSocket for subscriptions
  restLink // Use REST/HTTP for queries and mutations
);
```

### 3. Files Created/Modified

#### Modified Files

- **src/apollo/apolloClient.ts**: Added WebSocket link and split link configuration
- **src/App.tsx**: Added subscriptions tab and component

#### New Files

- **src/apollo/subscriptions.ts**: GraphQL subscription definitions
- **src/components/SubscriptionDemo.tsx**: Demo component showing real-time updates
- **src/components/SubscriptionDemo.css**: Styles for subscription demo

## Architecture

### Link Chain

```
Apollo Client
    ↓
Error Link (error handling)
    ↓
Split Link (routing)
    ├─→ WebSocket Link (subscriptions)
    └─→ REST Link (queries/mutations)
```

### How It Works

1. **Query/Mutation Flow**:

   ```
   Component → Apollo Client → Split Link → REST Link → HTTP Request → API
   ```

2. **Subscription Flow**:
   ```
   Component → Apollo Client → Split Link → WebSocket Link → WS Connection → Real-time Updates
   ```

## Usage Examples

### Defining a Subscription

```typescript
import { gql } from "@apollo/client";

export const DATA_SUBSCRIPTION = gql`
  subscription OnDataUpdate {
    dataUpdated {
      id
      message
      timestamp
    }
  }
`;
```

### Using Subscriptions in Components

#### With useSubscription Hook (Recommended)

```typescript
import { useSubscription } from "@apollo/client";
import { DATA_SUBSCRIPTION } from "../apollo/subscriptions";

function MyComponent() {
  const { data, loading, error } = useSubscription(DATA_SUBSCRIPTION);

  if (loading) return <p>Connecting...</p>;
  if (error) return <p>Error: {error.message}</p>;
  if (!data) return <p>No data</p>;

  return (
    <div>
      <h3>Latest Update:</h3>
      <p>{data.dataUpdated.message}</p>
    </div>
  );
}
```

#### With Apollo Client Subscribe Method

```typescript
import apolloClient from "../apollo/apolloClient";
import { DATA_SUBSCRIPTION } from "../apollo/subscriptions";

// In component or effect
const subscription = apolloClient
  .subscribe({
    query: DATA_SUBSCRIPTION,
  })
  .subscribe({
    next: (response) => {
      console.log("Received:", response.data);
    },
    error: (error) => {
      console.error("Subscription error:", error);
    },
  });

// Cleanup
return () => subscription.unsubscribe();
```

## Features Demonstrated

### 1. **Real-time Updates**

- Live data streaming via WebSocket
- Automatic reconnection on connection loss
- Graceful error handling

### 2. **Connection Status**

- Visual indicator showing connection state
- Animated pulse effect when connected
- Clear feedback on connection issues

### 3. **Message Display**

- Auto-updating message list
- Smooth animations for new messages
- Message history with timestamps

### 4. **Error Handling**

- Network error detection
- User-friendly error messages
- Automatic retry logic

## Configuration Options

### WebSocket Client Options

```typescript
createClient({
  url: "wss://api.example.com/graphql",
  connectionParams: {
    reconnect: true,
    connectionTimeout: 10000,
    // Add authentication
    authToken: "your-token-here",
  },
  retryAttempts: 5,
  shouldRetry: () => true,
  on: {
    connected: () => console.log("Connected"),
    closed: () => console.log("Disconnected"),
    error: (error) => console.error("Error:", error),
  },
});
```

## Production Considerations

### 1. **Authentication**

```typescript
const wsLink = new GraphQLWsLink(
  createClient({
    url: "wss://api.example.com/graphql",
    connectionParams: async () => {
      const token = await getAuthToken();
      return {
        authorization: token ? `Bearer ${token}` : "",
      };
    },
  })
);
```

### 2. **Error Handling**

```typescript
const wsLink = new GraphQLWsLink(
  createClient({
    url: "wss://api.example.com/graphql",
    on: {
      error: (error) => {
        // Log to error tracking service
        console.error("WebSocket error:", error);
      },
      closed: () => {
        // Handle disconnection
        console.log("Connection closed");
      },
    },
  })
);
```

### 3. **Resource Cleanup**

Always unsubscribe when components unmount:

```typescript
useEffect(() => {
  const subscription = apolloClient.subscribe({...});

  return () => {
    subscription.unsubscribe();
  };
}, []);
```

## Common Use Cases

### 1. **Chat Applications**

```graphql
subscription OnNewMessage {
  messageAdded {
    id
    content
    sender
    timestamp
  }
}
```

### 2. **Live Notifications**

```graphql
subscription OnNotification {
  notificationReceived {
    id
    type
    message
    read
  }
}
```

### 3. **Real-time Analytics**

```graphql
subscription OnMetricsUpdate {
  metricsUpdated {
    activeUsers
    pageViews
    conversions
  }
}
```

### 4. **Collaborative Editing**

```graphql
subscription OnDocumentChange {
  documentUpdated(documentId: $id) {
    content
    updatedBy
    version
  }
}
```

## Troubleshooting

### Connection Issues

1. Check WebSocket URL (should start with `wss://` or `ws://`)
2. Verify server supports GraphQL subscriptions
3. Check for CORS issues
4. Ensure proper authentication headers

### Performance

1. Limit subscription scope
2. Implement pagination for large datasets
3. Use throttling/debouncing for high-frequency updates
4. Clean up subscriptions properly

### Testing

```typescript
// Mock subscription for testing
const mockSubscription = {
  subscribe: jest.fn(() => ({
    unsubscribe: jest.fn(),
  })),
};
```

## Resources

- [Apollo Client Subscriptions](https://www.apollographql.com/docs/react/data/subscriptions/)
- [graphql-ws Documentation](https://github.com/enisdenjo/graphql-ws)
- [WebSocket Protocol](https://datatracker.ietf.org/doc/html/rfc6455)
- [GraphQL Subscriptions Spec](https://github.com/graphql/graphql-spec/blob/main/rfcs/Subscriptions.md)

## Next Steps

1. Connect to a real GraphQL API with subscriptions
2. Implement authentication for WebSocket connections
3. Add more subscription types (notifications, updates, etc.)
4. Implement optimistic UI updates
5. Add subscription filters and variables
6. Create subscription hooks for common patterns

---

**Note**: The current demo simulates subscription behavior. In production, you would connect to a GraphQL server that supports subscriptions via WebSocket (like Apollo Server, Hasura, AWS AppSync, etc.).
