import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface Book {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface BooksState {
  books: Book[];
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
}

const initialState: BooksState = {
  books: [],
  selectedBook: null,
  loading: false,
  error: null,
  searchQuery: "",
};

const booksSlice = createSlice({
  name: "books",
  initialState,
  reducers: {
    setBooks: (state, action: PayloadAction<Book[]>) => {
      state.books = action.payload;
      state.loading = false;
      state.error = null;
    },
    setSelectedBook: (state, action: PayloadAction<Book | null>) => {
      state.selectedBook = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearBooks: (state) => {
      state.books = [];
      state.selectedBook = null;
      state.error = null;
    },
  },
});

export const {
  setBooks,
  setSelectedBook,
  setLoading,
  setError,
  setSearchQuery,
  clearBooks,
} = booksSlice.actions;

export default booksSlice.reducer;
