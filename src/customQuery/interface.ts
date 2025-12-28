import type { DocumentNode } from "graphql";

export interface IUseCustomQuery<TData = unknown> {
  apolloFunc: DocumentNode;
  query?: DocumentNode | string;
  variables?: object;
  fetchPolicy?: string;
  skip?: boolean;
  onSuccess: (data: TData) => void;
  onError?: (error: Error) => void;
  context?: object;
  shouldResubscribe?: boolean;
}
