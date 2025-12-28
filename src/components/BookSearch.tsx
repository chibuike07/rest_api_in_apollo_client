import React, { useState, type FormEvent } from "react";
import styled from "styled-components";
import { SEARCH_BOOKS } from "../apollo/queries";
import { useCustomQuery } from "../customQuery/customQuery";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { setBooks, setSearchQuery } from "../redux/slices/booksSlice";

interface Book {
  id: string;
  volumeInfo: {
    title: string;
    subtitle?: string;
    authors?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
    };
    publishedDate?: string;
  };
}

interface BooksData {
  books: {
    items: Book[];
  };
}

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Title = styled.h2`
  color: #333;
  margin-bottom: 20px;
`;

const SearchForm = styled.form`
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 12px 20px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.3s;

  &:focus {
    border-color: #1976d2;
  }
`;

const SearchButton = styled.button<{ disabled?: boolean }>`
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  background-color: ${(props) => (props.disabled ? "#ccc" : "#1976d2")};
  border: none;
  border-radius: 8px;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  transition: background-color 0.3s;

  &:hover:not(:disabled) {
    background-color: #1565c0;
  }
`;

const ErrorMessage = styled.div`
  padding: 15px;
  background-color: #ffebee;
  border: 1px solid #f44336;
  border-radius: 8px;
  color: #c62828;
  margin-bottom: 20px;
`;

const Loading = styled.div`
  text-align: center;
  padding: 40px;
  font-size: 18px;
  color: #666;
`;

const BooksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
`;

const BookCard = styled.div`
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 16px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
`;

const BookImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: contain;
  border-radius: 8px;
  margin-bottom: 12px;
  background-color: #f5f5f5;
`;

const BookInfo = styled.div``;

const BookTitle = styled.h3`
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #333;
  line-height: 1.4;
`;

const BookSubtitle = styled.p`
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  font-style: italic;
`;

const BookAuthors = styled.p`
  font-size: 14px;
  color: #1976d2;
  margin: 0 0 8px 0;
  font-weight: 500;
`;

const BookDate = styled.p`
  font-size: 13px;
  color: #999;
  margin: 0 0 12px 0;
`;

const BookDescription = styled.p`
  font-size: 14px;
  color: #555;
  line-height: 1.6;
  margin: 0;
`;

const NoResults = styled.p`
  text-align: center;
  padding: 40px;
  font-size: 18px;
  color: #666;
`;

const BookSearch: React.FC = () => {
  const [query, setQuery] = useState("");
  const [shouldSearch, setShouldSearch] = useState(false);
  const dispatch = useAppDispatch();
  const { books, searchQuery } = useAppSelector((state) => state.books);

  const { loading, error } = useCustomQuery({
    apolloFunc: SEARCH_BOOKS,
    skip: !searchQuery || !shouldSearch,
    variables: { query: searchQuery || "" },
    context: { clientType: "rest" },
    onSuccess: (data: unknown) => {
      console.log("Apollo query success:", data);
      const booksData = data as BooksData;
      if (booksData?.books?.items) {
        dispatch(setBooks(booksData.books.items));
      } else {
        dispatch(setBooks([]));
      }
      setShouldSearch(false);
    },
    onError: (err: unknown) => {
      console.error("Apollo query error:", err);
      setShouldSearch(false);
    },
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    dispatch(setSearchQuery(query));
    setShouldSearch(true);
  };

  return (
    <Container>
      <Title>Search Books with Apollo Client (REST API)</Title>

      <SearchForm onSubmit={handleSearch}>
        <SearchInput
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for books..."
        />
        <SearchButton type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </SearchButton>
      </SearchForm>

      {error && (
        <ErrorMessage>
          <strong>Error:</strong> {error.message || "Failed to fetch books"}
        </ErrorMessage>
      )}

      {loading && <Loading>Loading...</Loading>}

      {books.length > 0 && (
        <BooksGrid>
          {books.map((book: Book) => (
            <BookCard key={book.id}>
              {book.volumeInfo.imageLinks?.thumbnail && (
                <BookImage
                  src={book.volumeInfo.imageLinks.thumbnail}
                  alt={book.volumeInfo.title}
                />
              )}
              <BookInfo>
                <BookTitle>{book.volumeInfo.title}</BookTitle>
                {book.volumeInfo.subtitle && (
                  <BookSubtitle>{book.volumeInfo.subtitle}</BookSubtitle>
                )}
                {book.volumeInfo.authors && (
                  <BookAuthors>
                    By: {book.volumeInfo.authors.join(", ")}
                  </BookAuthors>
                )}
                {book.volumeInfo.publishedDate && (
                  <BookDate>
                    Published: {book.volumeInfo.publishedDate}
                  </BookDate>
                )}
                {book.volumeInfo.description && (
                  <BookDescription>
                    {book.volumeInfo.description.substring(0, 150)}...
                  </BookDescription>
                )}
              </BookInfo>
            </BookCard>
          ))}
        </BooksGrid>
      )}

      {!loading && books.length === 0 && searchQuery && (
        <NoResults>No books found. Try a different search.</NoResults>
      )}
    </Container>
  );
};

export default BookSearch;
