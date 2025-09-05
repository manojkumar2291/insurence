(function() {
    // --- START OF CONFIGURATION ---
    // IMPORTANT: Replace this with your actual API endpoint URL
    const API_URL = 'http://localhost:4000/api'; 
    // --- END OF CONFIGURATION ---

    // Global variables to hold state
    let formData = {
        name: '', dob: '', mobile: '', email: '',
        insurance_type: '', city: '', state: '', consent_share: false
    };
    let allStates = [];
    let allCities = [];

    // Main function to initialize the widget
    function initializeWidget() {
        const { State, City } = window.countryStateCity; // Access the loaded library
        allStates = State.getStatesOfCountry('IN');
        
        injectCSS();
        createDOM();
        attachEventListeners();
    }

    // Function to load the country-state-city library from a CDN
    function loadScript(url, callback) {
        const script = document.createElement('script');
        script.src = url;
        script.onload = callback;
        script.onerror = () => console.error('Failed to load the country-state-city script.');
        document.head.appendChild(script);
    }
    
    // Injects all necessary CSS into the page's <head>
    function injectCSS() {
        // I've added basic styles for the success animation as they were missing.
        const css = `
            #floating-button {
                position: fixed; bottom: 20px; right: 20px; background: #1129ce; color: white;
                padding: 12px 18px; border-radius: 50px; cursor: pointer; z-index: 9998;
                font-family: sans-serif;
            }
            #form-popup {
                position: fixed; bottom: 20px; right: 20px; border-radius: 10px; background: #1129ce;
                color: white; border: 1px solid #ccc; padding: 20px; z-index: 9999;
                box-shadow: 0 0 10px rgba(0,0,0,0.2); width: 300px; max-height: 90vh;
                overflow-y: auto; box-sizing: border-box; display: none;
            }
            #close-popup {
                position: absolute; top: 10px; right: 15px; font-size: 20px; color: #ffffff;
                cursor: pointer; line-height: 1;
            }
            #form-popup h3 { margin-top: 0; font-family: sans-serif; text-align: center; }
            #form-popup form label {
                display: block; margin-bottom: 5px; font-size: 0.9em; font-weight: bold; font-family: sans-serif;
            }
            #form-popup input, #form-popup select {
                width: 100%; margin-bottom: 10px; padding: 8px; box-sizing: border-box;
                border-radius: 5px; border: 1px solid #ddd;
            }
            #form-popup .consent-label {
                display: flex; align-items: center; margin-bottom: 10px; font-size: 0.9em; color: #ffffff;
                font-weight: normal; 
            }
            #form-popup .consent-label input[type="checkbox"] { width: auto; margin-right: 8px; }
            #form-popup button {
                background: #f70000; color: white; border: none; padding: 10px; width: 100%;
                cursor: pointer; border-radius: 5px; transition: background-color 0.3s ease; font-size: 16px;
            }
            .success-animation {
                text-align: center; padding: 20px;
            }
            .success-animation .checkmark {
                width: 50px; height: 50px; border-radius: 50%; background: #fff; color: #1129ce;
                font-size: 30px; line-height: 50px; margin: 0 auto 10px;
            }
        `;
        const style = document.createElement('style');
        style.innerHTML = css;
        document.head.appendChild(style);
    }

    // Creates the HTML elements for the button and form
    function createDOM() {
        const container = document.createElement('div');
        container.innerHTML = `
            <div id="floating-button">Insurance</div>
            <div id="form-popup">
                <span id="close-popup">✖</span>
                <h3>Insurance Lead Form</h3>
                <form id="insurance-lead-form">
                    <input name="name" placeholder="Name" required />
                    <label>Date of Birth</label>
                    <input name="dob" type="date" required />
                    <input name="mobile" placeholder="Mobile Number" maxLength="10" required />
                    <input name="email" placeholder="Email" type="email" />
                    <label>Insurance Type</label>
                    <select name="insurance_type">
                        <option value="">Select Insurance Type</option>
                        <option>Health</option><option>Life</option><option>Critical Illness</option>
                    </select>
                    <label>State</label>
                    <select name="state" required>
                        <option value="">Select State</option>
                    </select>
                    <label>City</label>
                    <select name="city" required>
                        <option value="">Select City</option>
                    </select>
                    <label class="consent-label">
                        <input type="checkbox" name="consent_share" required />
                        I consent to share my data
                    </label>
                    <button type="submit">Submit</button>
                </form>
                <div class="success-animation" style="display: none;">
                    <div class="checkmark">✔</div>
                    <p>Submitted Successfully!</p>
                </div>
            </div>
        `;
        document.body.appendChild(container);

        // Populate the states dropdown
        const stateSelect = document.querySelector('#form-popup select[name="state"]');
        allStates.forEach(state => {
            const option = document.createElement('option');
            option.value = state.name;
            option.textContent = state.name;
            option.dataset.isoCode = state.isoCode;
            stateSelect.appendChild(option);
        });
    }

    // Attaches all the necessary event listeners to the DOM elements
    function attachEventListeners() {
        const button = document.getElementById('floating-button');
        const formPopup = document.getElementById('form-popup');
        const closeBtn = document.getElementById('close-popup');
        const form = document.getElementById('insurance-lead-form');
        
        button.addEventListener('click', () => { formPopup.style.display = 'block'; });
        closeBtn.addEventListener('click', () => { formPopup.style.display = 'none'; });
        form.addEventListener('submit', handleSubmit);

        // Listen for changes on all inputs to update formData
        form.querySelectorAll('input, select').forEach(input => {
            input.addEventListener('change', (e) => {
                const { name, value, type, checked } = e.target;
                formData[name] = type === 'checkbox' ? checked : value;

                if (name === 'state') {
                    handleStateChange(e);
                }
            });
        });
    }

    function handleStateChange(e) {
        const selectedOption = e.target.options[e.target.selectedIndex];
        const stateIsoCode = selectedOption.dataset.isoCode;
        const citySelect = document.querySelector('#form-popup select[name="city"]');
        citySelect.innerHTML = '<option value="">Select City</option>'; // Clear previous cities

        if (stateIsoCode) {
            const { City } = window.countryStateCity;
            allCities = City.getCitiesOfState('IN', stateIsoCode);
            allCities.forEach(city => {
                const option = document.createElement('option');
                option.value = city.name;
                option.textContent = city.name;
                citySelect.appendChild(option);
            });
        }
    }
    
    // Form validation logic
    function validate() {
        const mobileRegex = /^[0-9]{10}$/;
        if (!mobileRegex.test(formData.mobile)) {
            alert('Please enter a valid 10-digit mobile number.');
            return false;
        }
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            alert('Please enter a valid email address.');
            return false;
        }
        const dobDate = new Date(formData.dob);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!formData.dob || dobDate >= today) {
            alert('Date of Birth must be a valid date in the past.');
            return false;
        }
        if (!formData.consent_share) {
            alert('You must consent to share your data.');
            return false;
        }
        return true;
    }

    // Handles the form submission
    async function handleSubmit(e) {
        e.preventDefault();
        // Update formData one last time before submission
        const formElements = e.target.elements;
        for (const input of formElements) {
            if (input.name) {
                formData[input.name] = input.type === 'checkbox' ? input.checked : input.value;
            }
        }
        
        if (!validate()) return;
        
        const submitButton = e.target.querySelector('button');
        submitButton.textContent = 'Submitting...';
        submitButton.disabled = true;

        try {
            const res = await fetch(`${API_URL}/leads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const result = await res.json();
            if (res.ok) {
                const formEl = document.getElementById('insurance-lead-form');
                const successEl = document.querySelector('#form-popup .success-animation');
                formEl.style.display = 'none';
                successEl.style.display = 'block';

                setTimeout(() => {
                    formEl.reset();
                    document.getElementById('form-popup').style.display = 'none';
                    formEl.style.display = 'block';
                    successEl.style.display = 'none';
                    submitButton.textContent = 'Submit';
                    submitButton.disabled = false;
                    // Reset formData object
                    formData = {
                        name: '', dob: '', mobile: '', email: '', insurance_type: '', 
                        city: '', state: '', consent_share: false
                    };
                }, 2000);
            } else {
                alert('Error: ' + (result.error || 'Unknown error'));
                submitButton.textContent = 'Submit';
                submitButton.disabled = false;
            }
        } catch (err) {
            alert('Network error: Could not connect to the server.');
            console.error(err);
            submitButton.textContent = 'Submit';
            submitButton.disabled = false;
        }
    }
    
    // Start the process when the host page loads
    // We must load the external library first, then initialize the widget
    window.addEventListener('load', () => {
        loadScript('https://cdn.jsdelivr.net/npm/country-state-city@3.2.1/dist/umd/country-state-city.min.js', initializeWidget);
    });

})(); // Immediately-Invoked Function Expression to keep everything self-contained