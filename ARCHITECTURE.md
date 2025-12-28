# Project Architecture Guide

## Overview

This project demonstrates how to integrate Apollo Client with REST APIs and use multiple router links setup, Redux Toolkit, Styled Component and Apollo Subscription in a TypeScript application.

## Key Components

### 1. Apollo Client Configuration (`src/apollo/apolloClient.ts`)

- Configures Apollo Client with REST Link
- Includes error handling middleware
- Uses Google Books API as the REST endpoint
- Configure multiple router links
  - Apollo Subscriptions
  - Restful API
  - Apollo GraphQL

### 2. GraphQL Queries for REST (`src/apollo/queries.ts`)

- Defines queries using `@rest` directive
- Transforms REST endpoints to GraphQL-like queries
- Example: `SEARCH_BOOKS` query

### 3. Redux Store (`src/redux/`)

- **store.ts**: Configures the Redux store
- **slices/booksSlice.ts**: Manages books state
- **hooks.ts**: Typed Redux hooks for TypeScript

### 4. REST API Context (`src/context/RestApiContext.tsx`)

- Creates axios instance with interceptors
- Provides REST API methods via context
- Professional error handling

### 5. Providers (`src/providers/AppProviders.tsx`)

- Combines Redux Provider and Apollo Provider
- Wraps app with Error Boundaries
- Ensures proper provider hierarchy

### 6. Components

- **ErrorBoundary.tsx**: Catches and displays errors
- **BookSearch.tsx**: Uses Apollo Client with REST Link
- **DirectRestApi.tsx**: Uses Axios via Context

## Data Flow

### Apollo Client Approach

```
User Input → BookSearch Component → Apollo Client → REST Link → Google Books API
                ↓
Redux Store ← Dispatch Actions ← Process Response
```

### Direct REST Approach

```
User Input → DirectRestApi Component → useRestApi Hook → Axios → Google Books API
                ↓
Redux Store ← Dispatch Actions ← Process Response
```

## Provider Hierarchy

```
StrictMode
  └── AppProviders
        ├── ErrorBoundary (outer)
        └── ReduxProvider (store)
              └── ApolloProvider (apolloClient)
                    └── ErrorBoundary (inner)
                          └── RestApiProvider
                                └── App
```

## Key Features

### 1. Error Handling

- **Error Boundaries**: Catch React component errors
- **Apollo Error Link**: Handle Apollo Client errors
- **Axios Interceptors**: Manage HTTP errors
- **Try-Catch**: Component-level error handling

### 2. State Management

- **Redux Toolkit**: Global state management
- **Apollo Cache**: Query result caching
- **Local State**: Component-specific state

### 3. Type Safety

- Full TypeScript support
- Typed Redux hooks
- Interface definitions
- Type-safe API calls

### 4. REST API Integration

Two approaches demonstrated:

1. **Apollo Client with REST Link**: GraphQL-like interface for REST APIs
2. **Apollo Subscriptions**: Setup of ws subscriptions

## Usage

### Using Apollo Client

```typescript
import apolloClient from "../apollo/apolloClient";
import { SEARCH_BOOKS } from "../apollo/queries";

const result = await useCustomQuery({
  query: SEARCH_BOOKS,
  variables: { query: "react" },
});
```

## Best Practices Demonstrated

1. **Separation of Concerns**: Clear distinction between data fetching, state management, and UI
2. **Error Handling**: Multiple layers of error handling for robustness
3. **Type Safety**: Full TypeScript coverage
4. **Reusability**: Shared contexts and hooks
5. **Professional Structure**: Organized file structure
6. **Clean Code**: Consistent naming and formatting

## API Information

### Google Books API

- **Base URL**: `https://www.googleapis.com/books/v1`
- **No Authentication Required**: Free for basic queries
- **Rate Limits**: Standard Google API rate limits apply

### Endpoints Used

- `GET /volumes?q={query}`: Search for books
- `GET /volumes/{id}`: Get book details

## Development

### Running the Project

```bash
npm run dev
```

### Building for Production

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Troubleshooting

### Common Issues

1. **Apollo Client not fetching**

   - Check network tab in browser
   - Verify REST Link configuration
   - Check Apollo Client cache policy

2. **Redux state not updating**

   - Verify dispatch calls
   - Check Redux DevTools
   - Ensure reducers are properly configured

3. **TypeScript errors**
   - Run `npm install` to ensure all types are installed
   - Check tsconfig.json settings

## Future Enhancements

- Add authentication
- Implement pagination
- Add more API endpoints
- Create custom hooks for data fetching
- Add unit and integration tests
- Implement optimistic updates
- Add service worker for offline support
