// API URL - Local JSON file
const apiUrl = './travel_recommendation_api.json';

// Get DOM elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');
const resultsContainer = document.getElementById('resultsContainer');
const searchMessage = document.getElementById('searchMessage');
const searchContainer = document.querySelector('.search-container');

// Global variable to store fetched data
let travelData = null;

async function fetchTravelData() {
    console.log('🌍 Starting to fetch travel data from:', apiUrl);
    
    try {
        // Fetch data from JSON file
        const response = await fetch(apiUrl);
        
        // Check if the request was successful
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Parse JSON data
        const data = await response.json();
        travelData = data;
        
        // ✅ Console.log to verify data is loaded successfully
        console.log('✅ Travel data loaded successfully!');
        console.log('📊 Complete data structure:', travelData);
        
        // Log detailed information about each category
        if (travelData.countries) {
            console.log(`🏙️ Countries loaded: ${travelData.countries.length}`);
            travelData.countries.forEach((country, index) => {
                console.log(`  ${index + 1}. ${country.name} - ${country.cities.length} cities`);
                country.cities.forEach(city => {
                    console.log(`     • ${city.name}`);
                    console.log(`       Image: ${city.imageUrl}`);
                    console.log(`       Description: ${city.description.substring(0, 50)}...`);
                });
            });
        }
        
        if (travelData.temples) {
            console.log(`🏛️ Temples loaded: ${travelData.temples.length}`);
            travelData.temples.forEach((temple, index) => {
                console.log(`  ${index + 1}. ${temple.name}`);
                console.log(`     Image: ${temple.imageUrl}`);
            });
        }
        
        if (travelData.beaches) {
            console.log(`🏖️ Beaches loaded: ${travelData.beaches.length}`);
            travelData.beaches.forEach((beach, index) => {
                console.log(`  ${index + 1}. ${beach.name}`);
                console.log(`     Image: ${beach.imageUrl}`);
            });
        }
        
        // Validate data structure
        validateDataStructure(travelData);
        
    } catch(error) {
        console.error('❌ Error fetching travel data:', error);
        console.error('Error details:', error.message);
        showMessage('Error loading travel data. Please try again later.', 'error');
    }
}

/**
 * Validate that the JSON data has the expected structure
 */
function validateDataStructure(data) {
    console.log('🔍 Validating data structure...');
    
    const requiredKeys = ['countries', 'temples', 'beaches'];
    const missingKeys = requiredKeys.filter(key => !data[key]);
    
    if (missingKeys.length > 0) {
        console.warn('⚠️ Missing keys in data:', missingKeys);
    } else {
        console.log('✅ Data structure is valid!');
    }
    
    // Check if images need to be replaced
    let needsImageReplacement = false;
    
    if (data.countries) {
        data.countries.forEach(country => {
            country.cities.forEach(city => {
                if (city.imageUrl.includes('enter_your_image')) {
                    needsImageReplacement = true;
                }
            });
        });
    }
    
    if (data.temples) {
        data.temples.forEach(temple => {
            if (temple.imageUrl.includes('enter_your_image')) {
                needsImageReplacement = true;
            }
        });
    }
    
    if (data.beaches) {
        data.beaches.forEach(beach => {
            if (beach.imageUrl.includes('enter_your_image')) {
                needsImageReplacement = true;
            }
        });
    }
    
    if (needsImageReplacement) {
        console.warn('⚠️ NOTE: Some images are placeholders. Please replace "enter_your_image" URLs with actual image paths.');
    }
}

/**
 * Search function to find recommendations based on user input
 * Searches through countries, temples, and beaches
 */
async function searchRecommendations() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    console.log('🔍 Search initiated with term:', searchTerm);
    
    if (searchTerm === '') {
        console.warn('⚠️ Empty search term');
        showMessage('Please enter a valid search query', 'error');
        return;
    }
    
    // Load data if not already loaded
    if (!travelData) {
        console.log('📥 Data not loaded yet, fetching now...');
        await fetchTravelData();
    }
    
    if (!travelData) {
        console.error('❌ Unable to load travel data');
        showMessage('Unable to load travel data', 'error');
        return;
    }
    
    // Search in the data
    const results = [];
    
    // Search in countries and cities
    if (searchTerm.includes('countr') || searchTerm.includes('cit')) {
        console.log('🏙️ Searching in countries and cities...');
        travelData.countries.forEach(country => {
            country.cities.forEach(city => {
                results.push({
                    name: city.name,
                    imageUrl: city.imageUrl,
                    description: city.description,
                    timezone: city.timezone,  // ✅ Include timezone
                    type: 'city'
                });
            });
        });
        console.log(`Found ${results.length} cities`);
    }
    
    // Search in temples
    if (searchTerm.includes('temple')) {
        console.log('🏛️ Searching in temples...');
        const templesFound = travelData.temples.length;
        travelData.temples.forEach(temple => {
            results.push({
                name: temple.name,
                imageUrl: temple.imageUrl,
                description: temple.description,
                timezone: temple.timezone,  // ✅ Include timezone
                type: 'temple'
            });
        });
        console.log(`Found ${templesFound} temples`);
    }
    
    // Search in beaches
    if (searchTerm.includes('beach')) {
        console.log('🏖️ Searching in beaches...');
        const beachesFound = travelData.beaches.length;
        travelData.beaches.forEach(beach => {
            results.push({
                name: beach.name,
                imageUrl: beach.imageUrl,
                description: beach.description,
                timezone: beach.timezone,  // ✅ Include timezone
                type: 'beach'
            });
        });
        console.log(`Found ${beachesFound} beaches`);
    }
    
    // Display results
    if (results.length > 0) {
        console.log(`✅ Total results found: ${results.length}`);
        console.log('Results:', results);
        displayResults(results);
        hideMessage();
        
        // Scroll to results
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    } else {
        console.warn('⚠️ No results found for search term:', searchTerm);
        showMessage('No results found. Try searching for "beach", "temple", or "country"', 'error');
        clearResults();
    }
}

/**
 * Get local time for a specific timezone
 * @param {string} timezone - IANA timezone identifier (e.g., 'America/New_York')
 * @returns {string} Formatted local time string
 */
function getLocalTime(timezone) {
    try {
        if (!timezone) {
            console.warn('⚠️ No timezone provided, using UTC');
            timezone = 'UTC';
        }
        
        const options = {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        
        const formatter = new Intl.DateTimeFormat('en-US', options);
        const localTime = formatter.format(new Date());
        
        console.log(`🕐 Local time in ${timezone}: ${localTime}`);
        return localTime;
        
    } catch (error) {
        console.error(`❌ Error getting time for timezone ${timezone}:`, error);
        return 'Time unavailable';
    }
}

/**
 * Format time in a shorter format for display
 * @param {string} timezone - IANA timezone identifier
 * @returns {object} Object with time and date strings
 */
function getFormattedLocalTime(timezone) {
    try {
        if (!timezone) {
            return { time: 'N/A', date: 'N/A', fullDateTime: 'Time unavailable' };
        }
        
        const now = new Date();
        
        // Get time (e.g., "10:30 PM")
        const timeOptions = {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        };
        const time = new Intl.DateTimeFormat('en-US', timeOptions).format(now);
        
        // Get date (e.g., "Mon, Jan 15")
        const dateOptions = {
            timeZone: timezone,
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        };
        const date = new Intl.DateTimeFormat('en-US', dateOptions).format(now);
        
        // Full date time for logging
        const fullOptions = {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        const fullDateTime = new Intl.DateTimeFormat('en-US', fullOptions).format(now);
        
        return { time, date, fullDateTime };
        
    } catch (error) {
        console.error(`❌ Error formatting time for ${timezone}:`, error);
        return { time: 'N/A', date: 'N/A', fullDateTime: 'Time unavailable' };
    }
}

/**
 * Display results in the results container
 * Creates cards for each destination found
 */
function displayResults(results) {
    console.log('🖼️ Displaying results...');
    resultsContainer.innerHTML = '';
    
    results.forEach((result, index) => {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        // Determine the image URL
        let imageUrl;
        
        // Check if image URL needs to be replaced
        if (result.imageUrl && result.imageUrl.includes('enter_your_image')) {
            // Use placeholder service with better formatting
            const cleanName = result.name.replace(/,/g, '').replace(/\s+/g, '+');
            imageUrl = `https://placehold.co/400x250/1dd1a1/white?text=${cleanName}`;
            console.log(`  ⚠️ Using placeholder for: ${result.name}`);
        } else if (result.imageUrl && !result.imageUrl.includes('enter_your_image')) {
            // Use the actual image URL from JSON
            imageUrl = result.imageUrl;
            console.log(`  ✅ Using actual image: ${result.imageUrl}`);
        } else {
            // Fallback if no image URL
            const cleanName = result.name.replace(/,/g, '').replace(/\s+/g, '+');
            imageUrl = `https://placehold.co/400x250/00323c/white?text=${cleanName}`;
            console.log(`  ⚠️ No image URL, using fallback`);
        }
        
        console.log(`  ${index + 1}. Creating card for: ${result.name}`);
        console.log(`     Type: ${result.type}`);
        console.log(`     Final Image URL: ${imageUrl}`);
        
        // Create image element
        const imgElement = document.createElement('img');
        imgElement.src = imageUrl;
        imgElement.alt = result.name;
        imgElement.loading = 'lazy';
        
        // Handle image loading errors
        imgElement.onerror = function() {
            console.error(`❌ Failed to load image for: ${result.name}`);
            // Fallback to a different placeholder service
            const fallbackName = result.name.replace(/,/g, '').replace(/\s+/g, '+');
            this.src = `https://via.placeholder.com/400x250/1dd1a1/ffffff?text=${fallbackName}`;
        };
        
        imgElement.onload = function() {
            console.log(`✅ Image loaded successfully for: ${result.name}`);
        };
        
        // Create card content
        const cardContent = document.createElement('div');
        cardContent.className = 'result-card-content';
        
        // Get local time if timezone is available
        let localTimeHTML = '';
        if (result.timezone) {
            const { time, date, fullDateTime } = getFormattedLocalTime(result.timezone);
            console.log(`  🕐 Local time for ${result.name}: ${fullDateTime}`);
            
            localTimeHTML = `
                <div class="local-time-container">
                    <div class="local-time-icon">🕐</div>
                    <div class="local-time-info">
                        <div class="local-time-label">Local Time:</div>
                        <div class="local-time-value">${time}</div>
                        <div class="local-date-value">${date}</div>
                    </div>
                </div>
            `;
        }
        
        cardContent.innerHTML = `
            <h3>${result.name}</h3>
            ${localTimeHTML}
            <p>${result.description}</p>
            <button class="btn btn-visit">Visit</button>
        `;
        
        // Append elements to card
        card.appendChild(imgElement);
        card.appendChild(cardContent);
        
        resultsContainer.appendChild(card);
    });
    
    console.log(`✅ Displayed ${results.length} result cards`);
}

/**
 * Clear search results and reset the search input
 */
function clearResults() {
    console.log('🧹 Clearing search results...');
    resultsContainer.innerHTML = '';
    searchInput.value = '';
    hideMessage();
    console.log('✅ Results cleared');
}

// Show message
function showMessage(message, type = 'error') {
    searchMessage.textContent = message;
    searchMessage.className = type === 'error' ? 'search-message show' : 'search-message show success';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideMessage();
    }, 5000);
}

// Hide message
function hideMessage() {
    searchMessage.classList.remove('show');
}

/**
 * Toggle search bar visibility based on current section
 * Hides search bar in About Us and Contact Us sections
 */
function toggleSearchBar() {
    const currentHash = window.location.hash;
    
    // Hide search bar in About Us and Contact Us sections
    if (currentHash === '#about' || currentHash === '#contact') {
        searchContainer.classList.add('hidden');
        console.log(`🔒 Search bar hidden - Current section: ${currentHash}`);
    } else {
        searchContainer.classList.remove('hidden');
        console.log(`🔓 Search bar visible - Current section: ${currentHash || '#home'}`);
    }
}

// Event listeners
searchBtn.addEventListener('click', searchRecommendations);
clearBtn.addEventListener('click', clearResults);

// Allow Enter key to search
searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        searchRecommendations();
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        
        if (targetId === '#home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
        
        // Update search bar visibility after navigation
        setTimeout(() => {
            toggleSearchBar();
        }, 100);
    });
});

// Listen for hash changes (browser back/forward buttons)
window.addEventListener('hashchange', () => {
    console.log('📍 Hash changed to:', window.location.hash);
    toggleSearchBar();
});

// Listen for manual URL changes
window.addEventListener('popstate', () => {
    console.log('📍 Pop state event');
    toggleSearchBar();
});

// Contact form submission
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you for your message! We will get back to you soon.');
        contactForm.reset();
    });
}

// Load data on page load
window.addEventListener('load', () => {
    console.log('🚀 TravelBloom application loaded!');
    console.log('📡 Fetching initial travel data...');
    fetchTravelData();
    
    // Set initial search bar visibility based on current hash
    toggleSearchBar();
});

// Log script initialization
console.log('✅ travel_recommendation.js script loaded successfully');
