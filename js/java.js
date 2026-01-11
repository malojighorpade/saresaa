document.addEventListener("DOMContentLoaded", () => {
  console.log("Let's go write Javascript");
  let songs;

  let currentsong = new Audio();
  const playBtn = document.getElementById("play");
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    const [whole, decimal] = secs.split(".");
    return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${decimal}`;
  }

  async function getsongs() {
    let a = await fetch("/songs/");
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");
    let songs = [];
    for (let index = 0; index < as.length; index++) {
      const element = as[index];
      if (element.href.endsWith(".mp3")) {
        songs.push(element.href.split("/songs/")[1]);
      }
    }
    return songs;
  }

  const playMusic = (track) => {
    currentsong.src = "/songs/" + encodeURIComponent(track);
    currentsong.play();
    document.querySelector(".songinfo").innerHTML = decodeURIComponent(track).replace(".mp3", "");
    document.querySelector(".songtime").innerHTML = "00:00.00 / 00:00.00";
  };

  async function main() {
    songs = await getsongs();

    // Render the song list
    let songUL = document.querySelector(".songList ul");
    for (const song of songs) {
      songUL.innerHTML += `
        <li>
          <div class="left-icon">
            <img class="invert" src="/icons/playcard.png.png" alt="music note">
          </div>
          <div class="info">
            <div class="songname">${song.replaceAll("%20", " ")}</div>
          </div>
          <div class="playnow">
            <span>Play now</span>
            <img class="invert" src="icons/play.jpg.png" alt="play">
          </div>
        </li>`;
    }

    // Song list click handler
    Array.from(songUL.getElementsByTagName("li")).forEach(e => {
      e.addEventListener("click", () => {
        const songName = e.querySelector(".songname").innerText.trim();
        playMusic(songName);
      });
    });

    // Card click handler
    let cards = document.querySelectorAll(".card");
    cards.forEach((card, index) => {
      if (songs[index]) {
        card.dataset.song = songs[index];
        card.addEventListener("click", () => {
          console.log(`Playing from card: ${songs[index]}`);
          playMusic(songs[index]);
        });
      }
    });

    // Play/pause button
    playBtn.addEventListener("click", () => {
      if (currentsong.paused) {
        currentsong.play();
        playBtn.src = "icons/pause.svg";
      } else {
        currentsong.pause();
        playBtn.src = "icons/play.jpg.png";
      }
    });

    // Progress and time update
    currentsong.addEventListener("timeupdate", () => {
      if (!isNaN(currentsong.duration) && currentsong.duration > 0) {
        const progress = (currentsong.currentTime / currentsong.duration) * 100;
        document.querySelector(".mover").style.left = `${progress}%`;

        document.querySelector(".songtime").innerHTML =
          `${formatTime(currentsong.currentTime)} / ${formatTime(currentsong.duration)}`;
      }
    });

    // Seekbar click
    document.querySelector(".seekbar").addEventListener("click", e => {
      let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
      document.querySelector(".mover").style.left = percent + "%";
      currentsong.currentTime = (currentsong.duration * percent) / 100;
    });

    // Previous button
    previous.addEventListener("click", () => {
      console.log("previous clicked");
      let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
      if (index - 1 >= 0) {
        playMusic(songs[index - 1]);
      }
    });

    // Next button
    next.addEventListener("click", () => {
      console.log("next clicked");
      let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
      if (index + 1 < songs.length) {
        playMusic(songs[index + 1]);
      }
    });
  }

  main(); // Run the full setup
});
