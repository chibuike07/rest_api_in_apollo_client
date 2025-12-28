import { useState } from "react";
import "./App.css";
import BookSearch from "./components/BookSearch";
import RickAndMortyApi from "./components/RickAndMortyApi";
import SubscriptionDemo from "./components/SubscriptionDemo";
import { useAppSelector } from "./redux/hooks";

function App() {
  const [activeTab, setActiveTab] = useState<
    "apollo" | "rest" | "subscriptions" | "graphql"
  >("apollo");
  const { books, loading, error } = useAppSelector((state) => state.books);

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          React + TypeScript + Apollo Client + Redux Toolkit + Axios + Styled
          Components + Apollo Subscriptions
        </h1>
        <p>
          Demonstrating REST API integration with Apollo Client, Apollo
          Subscriptions, and Axios Context
        </p>
      </header>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "apollo" ? "active" : ""}`}
          onClick={() => setActiveTab("apollo")}
        >
          Apollo Client (REST Link)
        </button>
        <button
          className={`tab ${activeTab === "graphql" ? "active" : ""}`}
          onClick={() => setActiveTab("graphql")}
        >
          GraphQL API (Rick & Morty)
        </button>
        <button
          className={`tab ${activeTab === "subscriptions" ? "active" : ""}`}
          onClick={() => setActiveTab("subscriptions")}
        >
          Subscriptions (WebSocket)
        </button>
      </div>

      <div className="redux-state-info">
        <h3>Redux State</h3>
        <div className="state-display">
          <div>
            Books in Store: <strong>{books.length}</strong>
          </div>
          <div>
            Loading: <strong>{loading ? "Yes" : "No"}</strong>
          </div>
          <div>
            Error: <strong>{error || "None"}</strong>
          </div>
        </div>
      </div>

      <main className="main-content">
        {activeTab === "apollo" && <BookSearch />}
        {activeTab === "graphql" && <RickAndMortyApi />}
        {activeTab === "subscriptions" && <SubscriptionDemo />}
      </main>

      <footer className="app-footer">
        <p>
          Built with React, TypeScript, Apollo Client, Redux Toolkit, and Axios
        </p>
        <p>
          Using Google Books API + Rick and Morty GraphQL API + WebSocket
          Subscriptions
        </p>
      </footer>
    </div>
  );
}

export default App;
