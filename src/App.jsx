import React, { useState, useEffect } from 'react'
import Header from './components/Header';
import UserForm from './components/UserForm';
import { UserProvider } from './components/UserContext';
import { Routes, Route } from 'react-router-dom';
import Question from './components/Question';
import Results from './components/Results';

function App() {
  const [userName, setUserName] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [element, setElement] = useState(null);
  const [artwork, setArtwork] = useState(null);

  async function fetchArtwork(keyword) {
    try {
      // MET Museum API: Search for artworks with images related to the keyword
      const searchResponse = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${keyword}`);
      const data = await searchResponse.json();

      console.log("Search results:", data);

      if (data.objectIDs && data.objectIDs.length > 0) {

        const randomIndex = Math.floor(Math.random() * Math.min(data.objectIDs.length, 100));
        const objectID = data.objectIDs[randomIndex];

        const artworkResponse = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectID}`);
        const artworkData = await artworkResponse.json();

        // Check if a primaryImage is available
        if (artworkData && artworkData.primaryImage && artworkData.primaryImage !== '') {
          console.log("Image found!", artworkData);
          setArtwork({
            primaryImage: artworkData.primaryImage,
            title: artworkData.title || 'Untitled',
            artistDisplayName: artworkData.artistDisplayName || 'Unknown Artist',
            objectDate: artworkData.objectDate || 'Unknown Date'
          });
          return; // Successfully found, exit the function
        } else {
          console.log("No image found for this objectID, trying again.");
        }
      }
    } catch (error) {
      console.error('Error loading artwork:', error);
    }
  }

  const questions = [
    {
      question: "What's your favorite color?",
      options: ["Red 🔴", "Blue 🔵", "Green 🟢", "Yellow 🟡"],
    },
    {
      question: "Choose a vacation destination:",
      options: ["Beach 🏖️", "Mountains 🏔️", "City 🌆", "Countryside 🌄"],
    },
    {
      question: "Pick a hobby:",
      options: ["Reading 📚", "Sports ⚽", "Cooking 🍳", "Traveling ✈️"],
    },
    {
      question: "What's your ideal weather?",
      options: ["Sunny ☀️", "Rainy 🌧️", "Windy 🌬️", "Snowy ❄️"],
    },
    {
      question: "Choose a pet:",
      options: ["Dog 🐶", "Cat 🐱", "Fish 🐟", "Bird 🐦"],
    }
  ];

  const keywords = {
    Fire: "fire",
    Water: "water",
    Earth: "earth",
    Air: "air",
  };

  const elements = {
    // Question 1: Colors
    "Red 🔴": "Fire",
    "Blue 🔵": "Water",
    "Green 🟢": "Earth",
    "Yellow 🟡": "Air",

    // Question 2: Vacation
    "Beach 🏖️": "Water",
    "Mountains 🏔️": "Earth",
    "City 🌆": "Fire",
    "Countryside 🌄": "Air",

    // Question 3: Hobby
    "Reading 📚": "Air",
    "Sports ⚽": "Fire",
    "Cooking 🍳": "Fire",
    "Traveling ✈️": "Air",

    // Question 4: Weather
    "Sunny ☀️": "Fire",
    "Rainy 🌧️": "Water",
    "Windy 🌬️": "Air",
    "Snowy ❄️": "Water",

    // Question 5: Pet
    "Dog 🐶": "Fire",
    "Cat 🐱": "Earth",
    "Fish 🐟": "Water",
    "Bird 🐦": "Air",
  };

  function handleAnswer(answer) {
    setAnswers([...answers, answer]);
    setCurrentQuestionIndex(currentQuestionIndex + 1);
  };

  function handleUserFormSubmit(name) {
    setUserName(name);
  };

  function determineElement(answers) {
    const counts = {};
    answers.forEach(function (answer) {
      const element = elements[answer];
      counts[element] = (counts[element] || 0) + 1;
    });
    return Object.keys(counts).reduce(function (a, b) {
      return counts[a] > counts[b] ? a : b
    });
  };

  useEffect(
    function () {
      if (currentQuestionIndex === questions.length) {
        const selectedElement = determineElement(answers);
        setElement(selectedElement);
        fetchArtwork(keywords[selectedElement]);
      }
    },
    [currentQuestionIndex]
  );

  return (
    <>
      <UserProvider value={{ name: userName, setName: setUserName }}>
        <Header />
        <Routes>
          <Route path="/" element={<UserForm onSubmit={handleUserFormSubmit} />} />
          <Route
            path="/quiz"
            element={
              currentQuestionIndex < questions.length ? (
                <Question question={questions[currentQuestionIndex].question} options={questions[currentQuestionIndex].options} onAnswer={handleAnswer} />
              ) : (
                <Results element={element} artwork={artwork} />
              )
            }
          />
        </Routes>
      </UserProvider>
    </>
  )
}

export default App
