import { gql } from "@apollo/client";

// Query for searching books using Google Books API
export const SEARCH_BOOKS = gql`
  query SearchBooks($query: String!) {
    books(q: $query) {
      kind
      totalItems
      items {
        id
        kind
        etag
        selfLink
        volumeInfo {
          title
          subtitle
          authors
          publisher
          publishedDate
          description
          pageCount
          categories
          imageLinks {
            thumbnail
            smallThumbnail
          }
          language
          previewLink
          infoLink
        }
      }
    }
  }
`;

// Query for getting a specific book by ID
export const GET_BOOK_BY_ID = gql`
  query GetBookById($id: String!) {
    book(id: $id) {
      id
      kind
      etag
      selfLink
      volumeInfo {
        title
        subtitle
        authors
        publisher
        publishedDate
        description
        pageCount
        categories
        imageLinks {
          thumbnail
          smallThumbnail
        }
        language
        previewLink
        infoLink
      }
    }
  }
`;

export const GET_ALL_CHARACTERS = gql`
  query GetAllCharacters($page: Int, $name: String, $gender: String) {
    characters(page: $page, filter: { name: $name, gender: $gender }) {
      info {
        pages
        next
        count
      }
      results {
        id
        name
        species
        gender
        image
        location {
          id
          name
          type
        }
        episode {
          id
          name
          air_date
        }
      }
    }
  }
`;
