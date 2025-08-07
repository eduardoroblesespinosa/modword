document.addEventListener('DOMContentLoaded', () => {
    let audioContext;
    let oscillator;
    let gainNode;
    let currentlyPlayingButton = null;

    const initAudioContext = () => {
        if (!audioContext) {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                alert('La API de Web Audio no es soportada en este navegador.');
                console.error(e);
            }
        }
    };

    const playFrequency = (frequency) => {
        if (!audioContext) return;
        
        stopFrequency();

        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + 0.5); // Fade in to 50% volume

        oscillator.start();
    };

    const stopFrequency = () => {
        if (oscillator) {
            gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5); // Fade out
            oscillator.stop(audioContext.currentTime + 0.5);
            oscillator = null;
            gainNode = null;
        }
    };
    
    const allPlayButtons = document.querySelectorAll('.play-btn');

    allPlayButtons.forEach(button => {
        button.addEventListener('click', () => {
            initAudioContext();
             // Resume context on user gesture
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }

            const frequency = parseFloat(button.dataset.frequency);
            
            if (currentlyPlayingButton === button) {
                // This button is already active, so stop it
                stopFrequency();
                button.classList.remove('active');
                button.textContent = 'Sintonizar';
                currentlyPlayingButton = null;
            } else {
                // A new button is clicked, or nothing is playing
                // Deactivate the previously playing button
                if (currentlyPlayingButton) {
                    currentlyPlayingButton.classList.remove('active');
                    currentlyPlayingButton.textContent = 'Sintonizar';
                }
                
                // Play the new frequency
                playFrequency(frequency);
                
                // Activate the new button
                button.classList.add('active');
                button.textContent = 'Detener';
                currentlyPlayingButton = button;
            }
        });
    });
});

