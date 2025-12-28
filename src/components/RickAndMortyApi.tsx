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
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 10px;
  font-weight: 800;
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: #666;
`;

const SearchSection = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 16px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const SearchForm = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 20px;
  align-items: end;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  color: #ffffff;
  font-weight: 700;
  font-size: 1.1rem;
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

  &:focus {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
  }

  &::placeholder {
    color: #999;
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

  &:focus {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
  }

  option {
    color: #333;
    background: white;
    font-weight: 500;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;

  @media (max-width: 768px) {
    flex-direction: column;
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

  &:hover {
    background: #45a049;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
`;

const ResetButton = styled.button`
  padding: 12px 30px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const ErrorMessage = styled.div`
  padding: 20px;
  background: #ffebee;
  border: 2px solid #f44336;
  border-radius: 12px;
  color: #c62828;
  margin-bottom: 20px;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 20px;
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
`;

const LoadingText = styled.p`
  font-size: 1.2rem;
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

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 10px;
  }
`;

const InfoText = styled.span`
  color: #666;
  font-size: 0.95rem;

  strong {
    color: #667eea;
    font-weight: 700;
  }
`;

const CharactersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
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
`;

const CharacterImage = styled.img`
  width: 100%;
  height: 250px;
  object-fit: cover;
  display: block;
`;

const CharacterInfo = styled.div`
  padding: 20px;
`;

const CharacterName = styled.h3`
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 15px;
  font-weight: 700;
`;

const CharacterDetail = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
`;

const DetailLabel = styled.span`
  color: #999;
  font-weight: 500;
  font-size: 0.9rem;
`;

const DetailValue = styled.span`
  color: #333;
  font-weight: 600;
  font-size: 0.9rem;
`;

const EpisodesSection = styled.div`
  margin-top: 20px;
  padding-top: 15px;
  border-top: 2px solid #f0f0f0;
`;

const EpisodesTitle = styled.h4`
  font-size: 1rem;
  color: #667eea;
  margin-bottom: 12px;
  font-weight: 700;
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

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
    transform: none;
  }
`;

const PageInfo = styled.span`
  font-size: 1rem;
  color: #666;
  font-weight: 600;
`;

const NoResults = styled.div`
  text-align: center;
  padding: 80px 20px;
`;

const NoResultsIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 20px;
`;

const NoResultsText = styled.h3`
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 10px;
`;

const NoResultsSubtext = styled.p`
  font-size: 1rem;
  color: #999;
`;

export default RickAndMortyApi;
