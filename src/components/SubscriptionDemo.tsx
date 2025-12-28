import { useSubscription } from "@apollo/client/react";
import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { NEW_TODOS_SUBSCRIPTION } from "../apollo/subscriptions";

interface Todo {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
  user: {
    name: string;
  };
}

interface SubscriptionResponse {
  todos: Todo[];
}

const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e0e0e0;
`;

const Title = styled.h2`
  margin: 0;
  color: #333;
`;

const ConnectionStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f5f5f5;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
`;

const StatusIndicator = styled.span<{ $isConnected: boolean }>`
  font-size: 12px;
  animation: ${(props) => (props.$isConnected ? pulse : "none")} 2s infinite;
`;

const InfoSection = styled.div`
  background: #e3f2fd;
  border-left: 4px solid #2196f3;
  padding: 16px;
  margin-bottom: 20px;
  border-radius: 4px;

  p {
    margin: 0 0 10px 0;
    color: #1565c0;
  }

  ul {
    margin: 10px 0 0 0;
    padding-left: 20px;
    color: #1976d2;
  }

  li {
    margin: 5px 0;
  }

  code {
    background: rgba(0, 0, 0, 0.1);
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 0.9em;
  }
`;

const ErrorMessage = styled.div`
  padding: 15px;
  background-color: #ffebee;
  border: 1px solid #f44336;
  border-radius: 8px;
  color: #c62828;
  margin-bottom: 20px;

  code {
    background: rgba(0, 0, 0, 0.1);
    padding: 2px 6px;
    border-radius: 3px;
  }
`;

const Controls = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: #fafafa;
  border-radius: 8px;
`;

const ClearButton = styled.button`
  padding: 10px 20px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.3s;

  &:hover {
    background: #d32f2f;
  }
`;

const MessageCount = styled.span`
  font-size: 14px;
  color: #666;
  font-weight: 500;
`;

const MessagesContainer = styled.div`
  max-height: 500px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 15px;
  background: white;
  margin-bottom: 20px;
`;

const NoMessages = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #999;

  p {
    margin: 0;
    font-size: 16px;
  }
`;

const MessageCard = styled.div`
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-left: 3px solid #4caf50;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 10px;
  animation: ${slideIn} 0.3s ease-out;
`;

const MessageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
  color: #666;
`;

const MessageId = styled.span`
  font-family: "Courier New", monospace;
  background: #e0e0e0;
  padding: 2px 8px;
  border-radius: 3px;
`;

const MessageTime = styled.span`
  color: #999;
`;

const MessageContent = styled.div`
  color: #333;
  font-size: 14px;
  font-weight: 500;
`;

const TodoDetails = styled.div`
  margin-top: 8px;
  font-size: 0.9rem;
  font-weight: normal;
`;

const SubscriptionDemo: React.FC = () => {
  const [messages, setMessages] = useState<Todo[]>([]);

  // Use real GraphQL subscription
  const { data, loading, error } = useSubscription<SubscriptionResponse>(
    NEW_TODOS_SUBSCRIPTION
  );

  // Update messages when subscription data arrives
  React.useEffect(() => {
    if (data?.todos) {
      setMessages(data.todos);
    }
  }, [data]);

  const isConnected = !loading && !error;

  return (
    <Container>
      <Header>
        <Title>Apollo Subscriptions Demo</Title>
        <ConnectionStatus>
          <StatusIndicator $isConnected={isConnected}>
            {isConnected ? "🟢" : "🔴"}
          </StatusIndicator>
          <span>
            {loading ? "Connecting..." : error ? "Disconnected" : "Connected"}
          </span>
        </ConnectionStatus>
      </Header>

      <InfoSection>
        <p>
          <strong>Real-time GraphQL Subscription</strong> - Live public todos
          from Hasura's demo endpoint
        </p>
        <p>To enable this subscription:</p>
        <ul>
          <li>
            ✅ Add to .env:{" "}
            <code>VITE_WS_URL=wss://hasura.io/learn/graphql</code>
          </li>
          <li>
            ✅ Add to .env:{" "}
            <code>VITE_PUBLIC_DB_URL=https://hasura.io/learn/graphql</code>
          </li>
          <li>✅ WebSocket link configured (GraphQLWsLink)</li>
          <li>✅ Automatic reconnection support</li>
        </ul>
      </InfoSection>

      {error && (
        <ErrorMessage>
          <strong>Error:</strong> {error.message}
          <p style={{ fontSize: "0.9rem", marginTop: "10px" }}>
            Make sure you've set VITE_WS_URL in your .env file to:
            <br />
            <code>wss://hasura.io/learn/graphql</code>
          </p>
        </ErrorMessage>
      )}

      <Controls>
        <ClearButton onClick={() => setMessages([])}>Clear Display</ClearButton>
        <MessageCount>
          {messages.length} todo{messages.length !== 1 ? "s" : ""} received
        </MessageCount>
      </Controls>

      <MessagesContainer>
        {loading ? (
          <NoMessages>
            <p>Connecting to subscription...</p>
          </NoMessages>
        ) : messages.length === 0 ? (
          <NoMessages>
            <p>Waiting for todos... Real-time updates will appear here.</p>
          </NoMessages>
        ) : (
          messages.map((todo) => (
            <MessageCard key={todo.id}>
              <MessageHeader>
                <MessageId>ID: {todo.id}</MessageId>
                <MessageTime>
                  {new Date(todo.created_at).toLocaleString()}
                </MessageTime>
              </MessageHeader>
              <MessageContent>
                <strong>{todo.title}</strong>
                <TodoDetails>
                  <span>
                    Status: {todo.is_completed ? "✅ Completed" : "⏳ Pending"}
                  </span>
                  <br />
                  <span>By: {todo.user?.name || "Unknown"}</span>
                </TodoDetails>
              </MessageContent>
            </MessageCard>
          ))
        )}
      </MessagesContainer>
    </Container>
  );
};

export default SubscriptionDemo;
