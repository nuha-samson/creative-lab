const songs = Array.from(document.querySelectorAll('.song-item'));
const statusText = document.getElementById('status-text');

const playAllBtn = document.getElementById('btn-play-all');
const repeatOneBtn = document.getElementById('btn-repeat-one');
const repeatAllBtn = document.getElementById('btn-repeat-all');

let currentIndex = -1;
let currentAudio = null;

let playAll = false;
let repeatOne = false;
let repeatAll = false;

function resetAllUI() {
    songs.forEach(item => {
        item.classList.remove('playing');
        item.querySelector('.play-icon').textContent = '▶';
    });
    statusText.textContent = 'select a track';
}

function stopAllAudio(exceptAudio = null) {
    document.querySelectorAll('audio').forEach(audio => {
        if (audio !== exceptAudio) {
            audio.pause();
            audio.currentTime = 0;
        }
    });
}

function playSongAt(index) {
    if (index < 0 || index >= songs.length) {
        resetAllUI();
        currentIndex = -1;
        currentAudio = null;
        return;
    }

    const song = songs[index];
    const audioId = song.getAttribute('data-audio');
    const targetAudio = document.getElementById(audioId);
    const songTitle = song.querySelector('.song-name').textContent;

    if (!targetAudio) return;

    stopAllAudio(targetAudio);
    resetAllUI();

    targetAudio.loop = repeatOne;
    targetAudio.play();

    song.classList.add('playing');
    song.querySelector('.play-icon').textContent = '❚❚';
    statusText.textContent = `now playing · ${songTitle}`;

    currentIndex = index;
    currentAudio = targetAudio;
}

songs.forEach((song, index) => {
    song.addEventListener('click', () => {
        const audioId = song.getAttribute('data-audio');
        const targetAudio = document.getElementById(audioId);
        const songTitle = song.querySelector('.song-name').textContent;

        if (!targetAudio) return;

        // Pause if clicking the currently playing track
        if (currentAudio === targetAudio && !targetAudio.paused) {
            targetAudio.pause();
            song.querySelector('.play-icon').textContent = '▶';
            statusText.textContent = `paused · ${songTitle}`;
            return;
        }

        // Resume if clicking the currently paused track
        if (currentAudio === targetAudio && targetAudio.paused) {
            targetAudio.loop = repeatOne;
            targetAudio.play();
            song.classList.add('playing');
            song.querySelector('.play-icon').textContent = '❚❚';
            statusText.textContent = `now playing · ${songTitle}`;
            return;
        }

        playSongAt(index);
    });
});

// Handle what happens when a track ends (when repeatOne is off)
document.querySelectorAll('audio').forEach(audio => {
    audio.addEventListener('ended', () => {
        if (repeatOne) return;

        if (playAll || repeatAll) {
            const nextIndex = currentIndex + 1;
            if (nextIndex < songs.length) {
                playSongAt(nextIndex);
            } else if (repeatAll) {
                playSongAt(0);
            } else {
                resetAllUI();
                currentIndex = -1;
                currentAudio = null;
            }
        } else {
            resetAllUI();
            currentIndex = -1;
            currentAudio = null;
        }
    });
});

repeatOneBtn.addEventListener('click', () => {
    repeatOne = !repeatOne;
    repeatOneBtn.classList.toggle('active', repeatOne);
    repeatOneBtn.textContent = `Repeat One: ${repeatOne ? 'On' : 'Off'}`;
    if (currentAudio) {
        currentAudio.loop = repeatOne;
    }
});

playAllBtn.addEventListener('click', () => {
    playAll = !playAll;
    playAllBtn.classList.toggle('active', playAll);
    playAllBtn.textContent = `Play All: ${playAll ? 'On' : 'Off'}`;

    if (playAll && (!currentAudio || currentAudio.paused)) {
        playSongAt(currentIndex >= 0 ? currentIndex : 0);
    }
});

repeatAllBtn.addEventListener('click', () => {
    repeatAll = !repeatAll;
    repeatAllBtn.classList.toggle('active', repeatAll);
    repeatAllBtn.textContent = `Repeat All: ${repeatAll ? 'On' : 'Off'}`;

    if (repeatAll && (!currentAudio || currentAudio.paused)) {
        playSongAt(currentIndex >= 0 ? currentIndex : 0);
    }
});
