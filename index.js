/****************************************************
 * GIPHY PARTY - JAVASCRIPT FILE
 *
 * This file is responsible for:
 *  - Listening for user actions (form submit, button click)
 *  - Sending requests to the GIPHY API using axios
 *  - Receiving data from the API
 *  - Creating and adding GIFs to the page
 *  - Removing GIFs from the page
 ****************************************************/

/*
  This is our GIPHY API key.
  An API key is like a password that allows us to talk to GIPHY’s servers.
  Without it, GIPHY would reject our requests.
*/
const giphyApiKey = "MhAodEJIJxQMxW9XqxKjyXfNYdLoOIym";

/*
  Here we are grabbing elements from the HTML document
  so we can interact with them using JavaScript.
*/
const form = document.querySelector("#searchForm");      // The search form
const input = document.querySelector("#searchTerm");     // The text input
const results = document.querySelector("#results");      // Where GIFs will appear
const removeAllBtn = document.querySelector("#removeAllBtn"); // Clear button
const statusEl = document.querySelector("#status");      // Status messages

/*
  This helper function updates text on the page
  to give feedback to the user (loading, errors, etc.)
*/
function setStatus(message) {
  statusEl.textContent = message || "";
}

/*
  This function receives a single GIF object from GIPHY
  and creates the HTML needed to display it on the page.
*/
function addGifToPage(gif) {

  /*
    GIPHY gives us MANY image sizes.
    We try to use a medium-sized one first,
    and fall back to others if needed.
  */
  const gifUrl =
    gif?.images?.fixed_width?.url ||
    gif?.images?.downsized?.url ||
    gif?.images?.original?.url;

  // If for some reason no image exists, stop here
  if (!gifUrl) return;

  // Create a container div for the GIF
  const card = document.createElement("div");
  card.classList.add("gifCard");

  // Create the actual <img> element
  const img = document.createElement("img");
  img.src = gifUrl;
  img.alt = gif.title || "Giphy result";

  /*
    Optional feature:
    A button to remove ONE GIF instead of all
  */
  const removeOneBtn = document.createElement("button");
  removeOneBtn.textContent = "✕";
  removeOneBtn.classList.add("removeOne");

  // When clicked, remove only this GIF card
  removeOneBtn.addEventListener("click", () => {
    card.remove();
  });

  // Put everything together
  card.appendChild(img);
  card.appendChild(removeOneBtn);
  results.appendChild(card);
}

/*
  This function talks to the GIPHY API.
  It searches for GIFs using the user's search term.
*/
async function fetchRandomGif(searchTerm) {

  /*
    API endpoint:
    This is the URL we send requests to.
  */
  const endpoint = "https://api.giphy.com/v1/gifs/search";

  /*
    axios.get sends an HTTP GET request.
    The params object becomes query parameters in the URL.
  */
  const response = await axios.get(endpoint, {
    params: {
      api_key: giphyApiKey, // required by GIPHY
      q: searchTerm,        // what the user searched for
      limit: 25,            // how many GIFs we want back
      rating: "pg"          // keep content appropriate
    }
  });

  /*
    GIPHY sends back a LOT of data.
    The actual GIFs are inside response.data.data
  */
  const gifs = response.data.data;

  // If no GIFs were found, return null
  if (gifs.length === 0) return null;

  /*
    Choose ONE random GIF from the results
  */
  const randomIndex = Math.floor(Math.random() * gifs.length);
  return gifs[randomIndex];
}

/****************************************************
 * EVENT LISTENERS
 ****************************************************/

/*
  This runs when the user submits the search form
*/
form.addEventListener("submit", async (event) => {

  // Stop the page from refreshing
  event.preventDefault();

  // Get and clean the user's input
  const searchTerm = input.value.trim();

  // If the input is empty, show a message and stop
  if (!searchTerm) {
    setStatus("Please enter a search term.");
    return;
  }

  // Let the user know something is happening
  setStatus("Loading GIF...");

  try {
    // Ask GIPHY for a random GIF
    const gif = await fetchRandomGif(searchTerm);

    // If nothing came back, show a message
    if (!gif) {
      setStatus(`No GIFs found for "${searchTerm}".`);
      return;
    }

    // Add the GIF to the page
    addGifToPage(gif);

    // Update status message
    setStatus(`Added a GIF for "${searchTerm}".`);

    // Clear the input field
    form.reset();
    input.focus();

  } catch (error) {
    // If something goes wrong (network, API, etc.)
    console.error(error);
    setStatus("Something went wrong. Please try again.");
  }
});

/*
  This runs when the "Remove All GIFs" button is clicked
*/
removeAllBtn.addEventListener("click", () => {

  // Remove everything inside the results section
  results.innerHTML = "";

  // Update status message
  setStatus("All GIFs removed.");
});
