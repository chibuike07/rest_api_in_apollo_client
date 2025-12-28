import { ApolloProvider } from "@apollo/client/react";
import type { FC, ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import apolloClient from "../apollo/apolloClient";
import ErrorBoundary from "../components/ErrorBoundary";
import { store } from "../redux/store";

interface AppProvidersProps {
  children: ReactNode;
}

const AppProviders: FC<AppProvidersProps> = ({ children }) => {
  return (
    <ErrorBoundary>
      <ReduxProvider store={store}>
        <ApolloProvider client={apolloClient}>
          <ErrorBoundary>{children}</ErrorBoundary>
        </ApolloProvider>
      </ReduxProvider>
    </ErrorBoundary>
  );
};

export default AppProviders;
