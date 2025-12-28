import { gql } from "@apollo/client";

/**
 * FREE GRAPHQL SUBSCRIPTION ENDPOINTS:
 *
 * 1. Hasura Learn GraphQL Tutorial:
 *    - WebSocket: wss://hasura.io/learn/graphql
 *    - HTTP: https://hasura.io/learn/graphql
 *    - Features: Real-time todos, online users
 *
 * 2. Create your own using Hasura Cloud (Free Tier):
 *    - Sign up at https://hasura.io
 *    - Create a free project with PostgreSQL
 *    - Instant GraphQL API with subscriptions
 *
 * 3. Railway App + Hasura:
 *    - Deploy free Hasura instance on Railway
 *    - Get WebSocket URL for subscriptions
 *
 * Update your .env file:
 * VITE_WS_URL=wss://hasura.io/learn/graphql
 * VITE_PUBLIC_DB_URL=https://hasura.io/learn/graphql
 */

// Subscription for online users (Hasura Demo)
// Works with: wss://hasura.io/learn/graphql
export const ONLINE_USERS_SUBSCRIPTION = gql`
  subscription OnlineUsers {
    online_users(order_by: { user: { name: asc } }) {
      id
      user {
        id
        name
      }
    }
  }
`;

// Subscription for new todos (Hasura Demo)
// Works with: wss://hasura.io/learn/graphql
export const NEW_TODOS_SUBSCRIPTION = gql`
  subscription NewTodos {
    todos(
      order_by: { created_at: desc }
      limit: 10
      where: { is_public: { _eq: true } }
    ) {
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

// Subscription to watch all todos updates
export const TODOS_SUBSCRIPTION = gql`
  subscription TodosSubscription($limit: Int = 10) {
    todos(order_by: { created_at: desc }, limit: $limit) {
      id
      title
      is_completed
      created_at
      is_public
    }
  }
`;

// Legacy subscriptions (for reference - most public APIs don't support these)
export const CHARACTER_SUBSCRIPTION = gql`
  subscription OnCharacterAdded {
    characterStatusChanged {
      id
      name
      status
      species
      type
      gender
      image
    }
  }
`;

export const SIMULATED_SUBSCRIPTION = gql`
  subscription OnDataUpdate {
    dataUpdated {
      id
      message
      timestamp
    }
  }
`;
