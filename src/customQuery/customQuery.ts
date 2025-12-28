import { useQuery } from "@apollo/client/react/compiled";
import { useCallback, useEffect } from "react";
import type { IUseCustomQuery } from "./interface";

export const useCustomQuery = ({
  apolloFunc,
  onSuccess,
  skip,
  variables,
  onError,
  context,
}: IUseCustomQuery) => {
  const { data, error, loading, ...otherOption } = useQuery(apolloFunc, {
    variables: variables,
    skip: skip,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
    errorPolicy: "all",
    initialFetchPolicy: "cache-first",
    context: context,
  });

  const handleSuccess = useCallback(() => {
    if (!loading && data && onSuccess) {
      onSuccess(data);
    }
  }, [loading, data, onSuccess]);

  const handleError = useCallback(() => {
    if (error) {
      if (!window.location.pathname.startsWith("/dashboard")) {
        console.warn("error", error.message);
        return onError && onError(error);
      }
    }
  }, [error, onError]);

  useEffect(() => {
    handleError();
    handleSuccess();
  }, [data, error, loading, handleError, handleSuccess]);

  return { data, error, loading, ...otherOption };
};
