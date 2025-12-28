import React, { useState } from "react";
import styled from "styled-components";
import { GET_ALL_CHARACTERS } from "../apollo/queries";
import { useCustomQuery } from "../customQuery/customQuery";

// Types based on the GraphQL query structure
interface Episode {
  id: string;
  name: string;
  air_date: string;
}

interface Location {
  id: string;
  name: string;
  type: string;
}

interface Character {
  id: string;
  name: string;
  species: string;
  gender: string;
  image: string;
  location: Location;
  episode: Episode[];
}

interface CharactersData {
  characters: {
    info: {
      pages: number;
      next: number | null;
      count: number;
    };
    results: Character[];
  };
}

interface CharactersVars {
  page?: number;
  name?: string;
  gender?: string;
}

const RickAndMortyApi: React.FC = () => {
  const [page, setPage] = useState(1);
  const [nameFilter, setNameFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [searchName, setSearchName] = useState("");
  const [searchGender, setSearchGender] = useState("");
  const [data, setData] = useState<CharactersData | null>(null);

  const { loading, error } = useCustomQuery({
    apolloFunc: GET_ALL_CHARACTERS,
    skip: false,
    onSuccess: (data: unknown) => {
      console.log("Fetched characters:", data);
      setData(data as CharactersData);
    },
    variables: {
      page: page,
      name: searchName,
      gender: searchGender,
    } as CharactersVars,
    onError: (err: Error) => {
      console.error("Error fetching characters:", err.message);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchName(nameFilter);
    setSearchGender(genderFilter);
    setPage(1); // Reset to first page on new search
  };

  const handleReset = () => {
    setNameFilter("");
    setGenderFilter("");
    setSearchName("");
    setSearchGender("");
    setPage(1);
  };

  return (
    <Container>
      <Header>
        <Title>🛸 Rick and Morty Characters</Title>
        <Subtitle>Explore the multiverse with GraphQL</Subtitle>
      </Header>

      <SearchSection>
        <SearchForm onSubmit={handleSearch}>
          <InputGroup>
            <Label>Search by Name</Label>
            <Input
              type="text"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="e.g., Rick, Morty..."
            />
          </InputGroup>

          <InputGroup>
            <Label>Filter by Gender</Label>
            <Select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Genderless">Genderless</option>
              <option value="unknown">Unknown</option>
            </Select>
          </InputGroup>

          <ButtonGroup>
            <SearchButton type="submit">Search</SearchButton>
            <ResetButton type="button" onClick={handleReset}>
              Reset
            </ResetButton>
          </ButtonGroup>
        </SearchForm>
      </SearchSection>

      {error && (
        <ErrorMessage>
          <strong>Error:</strong> {error.message}
        </ErrorMessage>
      )}

      {loading && (
        <LoadingContainer>
          <Spinner />
          <LoadingText>Loading characters from the multiverse...</LoadingText>
        </LoadingContainer>
      )}

      {data && (
        <>
          <InfoBar>
            <InfoText>
              Found <strong>{data.characters.info.count}</strong> characters
            </InfoText>
            <InfoText>
              Page <strong>{page}</strong> of{" "}
              <strong>{data.characters.info.pages}</strong>
            </InfoText>
          </InfoBar>

          <CharactersGrid>
            {data.characters.results.map((character) => (
              <CharacterCard key={character.id}>
                <CharacterImage src={character.image} alt={character.name} />
                <CharacterInfo>
                  <CharacterName>{character.name}</CharacterName>
                  <CharacterDetail>
                    <DetailLabel>Species:</DetailLabel>
                    <DetailValue>{character.species}</DetailValue>
                  </CharacterDetail>
                  <CharacterDetail>
                    <DetailLabel>Gender:</DetailLabel>
                    <DetailValue>{character.gender}</DetailValue>
                  </CharacterDetail>
                  <CharacterDetail>
                    <DetailLabel>Location:</DetailLabel>
                    <DetailValue>{character.location.name}</DetailValue>
                  </CharacterDetail>
                  <CharacterDetail>
                    <DetailLabel>Type:</DetailLabel>
                    <DetailValue>
                      {character.location.type || "Unknown"}
                    </DetailValue>
                  </CharacterDetail>
                  <EpisodesSection>
                    <EpisodesTitle>
                      Episodes ({character.episode.length})
                    </EpisodesTitle>
                    <EpisodesList>
                      {character.episode.slice(0, 3).map((ep) => (
                        <Episode key={ep.id}>
                          <EpisodeName>{ep.name}</EpisodeName>
                          <EpisodeDate>{ep.air_date}</EpisodeDate>
                        </Episode>
                      ))}
                      {character.episode.length > 3 && (
                        <MoreEpisodes>
                          +{character.episode.length - 3} more episodes
                        </MoreEpisodes>
                      )}
                    </EpisodesList>
                  </EpisodesSection>
                </CharacterInfo>
              </CharacterCard>
            ))}
          </CharactersGrid>

          <Pagination>
            <PaginationButton
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
            >
              ← Previous
            </PaginationButton>
            <PageInfo>
              Page {page} of {data.characters.info.pages}
            </PageInfo>
            <PaginationButton
              onClick={() => setPage((p) => p + 1)}
              disabled={!data.characters.info.next || loading}
            >
              Next →
            </PaginationButton>
          </Pagination>
        </>
      )}

      {!loading && data && data.characters.results.length === 0 && (
        <NoResults>
          <NoResultsIcon>🔍</NoResultsIcon>
          <NoResultsText>No characters found</NoResultsText>
          <NoResultsSubtext>Try adjusting your search filters</NoResultsSubtext>
        </NoResults>
      )}
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;

  @media (max-width: 768px) {
    padding: 15px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }

  @media (max-width: 400px) {
    padding: 10px;
  }
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: 40px;

  @media (max-width: 480px) {
    margin-bottom: 25px;
  }
`;

const Title = styled.h1`
  font-size: clamp(1.5rem, 5vw, 2.5rem);
  color: #333;
  margin-bottom: 10px;
  font-weight: 800;

  @media (max-width: 480px) {
    margin-bottom: 8px;
  }
`;

const Subtitle = styled.p`
  font-size: clamp(0.875rem, 3vw, 1.1rem);
  color: #666;
`;

const SearchSection = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 16px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    padding: 20px;
    margin-bottom: 20px;
  }

  @media (max-width: 480px) {
    padding: 15px;
    border-radius: 12px;
    margin-bottom: 15px;
  }

  @media (max-width: 400px) {
    padding: 12px;
  }
`;

const SearchForm = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 20px;
  align-items: end;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 480px) {
    gap: 6px;
  }
`;

const Label = styled.label`
  color: #ffffff;
  font-weight: 700;
  font-size: clamp(0.9rem, 3vw, 1.1rem);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5), 0 0 2px rgba(0, 0, 0, 0.8);
  letter-spacing: 0.5px;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  transition: box-shadow 0.3s;
  background-color: #ffffff;
  color: #1a1a1a;
  font-weight: 500;
  min-width: 0;

  &:focus {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
  }

  &::placeholder {
    color: #999;
  }

  @media (max-width: 480px) {
    padding: 10px 12px;
    font-size: 14px;
  }

  @media (max-width: 400px) {
    padding: 10px;
    font-size: 13px;
  }
`;

const Select = styled.select`
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  cursor: pointer;
  background: white;
  color: #333;
  font-weight: 500;
  transition: box-shadow 0.3s;
  min-width: 0;

  &:focus {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
  }

  option {
    color: #333;
    background: white;
    font-weight: 500;
  }

  @media (max-width: 480px) {
    padding: 10px 12px;
    font-size: 14px;
  }

  @media (max-width: 400px) {
    padding: 10px;
    font-size: 13px;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 8px;
  }
`;

const SearchButton = styled.button`
  padding: 12px 30px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  min-height: 44px;

  &:hover {
    background: #45a049;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    width: 100%;
  }

  @media (max-width: 480px) {
    padding: 10px 20px;
    font-size: 14px;
  }

  @media (max-width: 400px) {
    padding: 10px 15px;
    font-size: 13px;
  }
`;

const ResetButton = styled.button`
  padding: 12px 30px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  backdrop-filter: blur(10px);
  white-space: nowrap;
  min-height: 44px;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    border-color: rgba(255, 255, 255, 0.8);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    width: 100%;
  }

  @media (max-width: 480px) {
    padding: 10px 20px;
    font-size: 14px;
  }

  @media (max-width: 400px) {
    padding: 10px 15px;
  }
`;

const ErrorMessage = styled.div`
  padding: 20px;
  background: #ffebee;
  border: 2px solid #f44336;
  border-radius: 12px;
  color: #c62828;
  margin-bottom: 20px;
  word-wrap: break-word;
  font-size: 14px;

  @media (max-width: 480px) {
    padding: 15px;
    font-size: 13px;
    border-radius: 10px;
  }

  @media (max-width: 400px) {
    padding: 12px;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 20px;

  @media (max-width: 480px) {
    padding: 60px 15px;
    gap: 15px;
  }
`;

const Spinner = styled.div`
  width: 60px;
  height: 60px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 480px) {
    width: 50px;
    height: 50px;
    border-width: 4px;
  }
`;

const LoadingText = styled.p`
  font-size: clamp(1rem, 3vw, 1.2rem);
  color: #666;
  font-weight: 500;
`;

const InfoBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #f5f5f5;
  border-radius: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 480px) {
    flex-direction: column;
    padding: 12px 15px;
    margin-bottom: 20px;
    gap: 8px;
  }
`;

const InfoText = styled.span`
  color: #666;
  font-size: clamp(0.8rem, 2.5vw, 0.95rem);

  strong {
    color: #667eea;
    font-weight: 700;
  }

  @media (max-width: 480px) {
    text-align: center;
  }
`;

const CharactersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 15px;
    margin-bottom: 20px;
  }
`;

const CharacterCard = styled.div`
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }

  @media (max-width: 480px) {
    border-radius: 12px;
  }
`;

const CharacterImage = styled.img`
  width: 100%;
  height: 250px;
  object-fit: cover;
  display: block;

  @media (max-width: 480px) {
    height: 200px;
  }

  @media (max-width: 400px) {
    height: 180px;
  }
`;

const CharacterInfo = styled.div`
  padding: 20px;

  @media (max-width: 480px) {
    padding: 15px;
  }

  @media (max-width: 400px) {
    padding: 12px;
  }
`;

const CharacterName = styled.h3`
  font-size: clamp(1.1rem, 4vw, 1.5rem);
  color: #333;
  margin-bottom: 15px;
  font-weight: 700;
  word-wrap: break-word;

  @media (max-width: 480px) {
    margin-bottom: 12px;
  }
`;

const CharacterDetail = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 10px;

  @media (max-width: 400px) {
    padding: 6px 0;
  }
`;

const DetailLabel = styled.span`
  color: #999;
  font-weight: 500;
  font-size: clamp(0.75rem, 2.5vw, 0.9rem);
  flex-shrink: 0;
`;

const DetailValue = styled.span`
  color: #333;
  font-weight: 600;
  font-size: clamp(0.75rem, 2.5vw, 0.9rem);
  text-align: right;
  word-wrap: break-word;
`;

const EpisodesSection = styled.div`
  margin-top: 20px;
  padding-top: 15px;
  border-top: 2px solid #f0f0f0;

  @media (max-width: 480px) {
    margin-top: 15px;
    padding-top: 12px;
  }
`;

const EpisodesTitle = styled.h4`
  font-size: clamp(0.9rem, 3vw, 1rem);
  color: #667eea;
  margin-bottom: 12px;
  font-weight: 700;

  @media (max-width: 480px) {
    margin-bottom: 10px;
  }
`;

const EpisodesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Episode = styled.div`
  background: #f9f9f9;
  padding: 10px;
  border-radius: 8px;
  border-left: 3px solid #667eea;
`;

const EpisodeName = styled.div`
  font-size: 0.85rem;
  color: #333;
  font-weight: 600;
  margin-bottom: 4px;
`;

const EpisodeDate = styled.div`
  font-size: 0.75rem;
  color: #999;
`;

const MoreEpisodes = styled.div`
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 600;
  text-align: center;
  padding: 8px;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 40px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    gap: 12px;
    margin-top: 25px;
  }
`;

const PaginationButton = styled.button`
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  min-height: 44px;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
    transform: none;
  }

  @media (max-width: 480px) {
    padding: 10px 20px;
    font-size: 14px;
  }

  @media (max-width: 400px) {
    padding: 10px 15px;
    font-size: 13px;
  }
`;

const PageInfo = styled.span`
  font-size: clamp(0.875rem, 3vw, 1rem);
  color: #666;
  font-weight: 600;
  padding: 8px 16px;
  background: #f5f5f5;
  border-radius: 8px;

  @media (max-width: 480px) {
    padding: 6px 12px;
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 80px 20px;

  @media (max-width: 480px) {
    padding: 60px 15px;
  }
`;

const NoResultsIcon = styled.div`
  font-size: clamp(2.5rem, 10vw, 4rem);
  margin-bottom: 20px;

  @media (max-width: 480px) {
    margin-bottom: 15px;
  }
`;

const NoResultsText = styled.h3`
  font-size: clamp(1.1rem, 4vw, 1.5rem);
  color: #333;
  margin-bottom: 10px;
  word-wrap: break-word;
`;

const NoResultsSubtext = styled.p`
  font-size: clamp(0.875rem, 3vw, 1rem);
  color: #999;
  word-wrap: break-word;
`;

export default RickAndMortyApi;
