<a href="https://alanjoyes-portfolio.onrender.com/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/rail-night.svg">
    <img src="./assets/rail-day.svg" width="100%" alt="Alan Joyes · Kerala, India">
  </picture>
</a>

<p align="center">
  <a href="https://alanjoyes-portfolio.onrender.com/">Portfolio</a>
  · <a href="https://www.linkedin.com/in/alan-joyes-2713aa338">LinkedIn</a>
  · <a href="mailto:alan.joyes7@gmail.com">Email</a>
  · <a href="https://github.com/alanjoyes7?tab=repositories">All repositories</a><br>
  <sub>Switch GitHub to dark mode to catch the night train.</sub>
</p>

## Hi, I’m Alan

I’m a Computer Science and Engineering student at Adi Shankara Institute of Engineering and Technology in Kerala. I build apps around questions I can test. Can a phone spot a rough patch of road? Who should collect a surplus food donation first? How can a team try a sensor dashboard before the hardware is ready?

## Departure board

| Project | What it does | Try this |
| --- | --- | --- |
| 🚑 **[Smart Hospital](https://github.com/alanjoyes7/SmartHospital)** | An invite-only monitoring console with synthetic vitals, saline levels, and fall alerts. React and Express serve the app, Turso stores the readings, and ESP32 firmware is ready for bench testing. | With an invite, watch a simulated reading arrive and open its history. [Open the app](https://smart-hospital-6ke9.onrender.com/) |
| 🛣️ **[EchoMap](https://github.com/alanjoyes7/echomap)** | An Expo app that records phone accelerometer and gyroscope readings and flags possible road bumps. | Replay a ride and compare the flagged points with the movement trace. [Open EchoMap](https://alanjoyes-echomap.onrender.com/) |
| 🍲 **[FoodResQ](https://github.com/alanjoyes7/FoodResQ)** | A food-rescue prototype that ranks nearby recipients and explains the order. | Try a surplus-food example and inspect why a recipient ranks first. [Try a match](https://alanjoyes-foodresq.onrender.com/) |
| 🚆 **[IRCTC Redesigned](https://github.com/alanjoyes7/irctc-redesigned)** | An illustrated train-search page with station swapping and flexible-date controls. The railway art above is a nod to this project. | Try Bengaluru to Chennai, then swap the stations. [Explore the route](https://irctc-redesigned.vercel.app/) |

## Under the hood · Smart Hospital

The hosted app accepts synthetic readings today. The repository includes a separate ESP32 and MQTT path for bench work. Both paths feed the same reading validation and alert logic.

```mermaid
flowchart LR
    A[Synthetic readings] --> C[Node.js validation]
    B[ESP32 through MQTT] -. Bench path .-> C
    C --> D[History and alerts]
    D --> E[React dashboard]
```

If you’re reviewing the code, start with the [deployment guide](https://github.com/alanjoyes7/SmartHospital/blob/main/docs/hosted.md) and the [hardware bench guide](https://github.com/alanjoyes7/SmartHospital/blob/main/docs/phase-1-hardware.md). Smart Hospital is an educational prototype.

## More stops

| Project | What I explored |
| --- | --- |
| [The Diome](https://github.com/alanjoyes7/sustainable-future) | Waste sorting in a PWA with a browser-local mode and optional Gemini classification. [Try the app](https://alanjoyes-the-diome.onrender.com/) |
| [AegisLab](https://github.com/alanjoyes7/AegisLab) | A browser-local workspace for reviewing security evidence, prioritizing findings, and tracking remediation. [Open the workspace](https://alanjoyes-aegislab.onrender.com/) |
| [Household Electricity Profiles](https://github.com/alanjoyes7/electricity-consumption) | Household energy clustering in Python and Streamlit, with PCA to visualize the profiles. [Open the dashboard](https://alanjoyes-electricity.onrender.com/) |

<details>
<summary>Five more builds</summary>

- [EcoTextile Marketplace](https://github.com/alanjoyes7/ecotextile-marketpkace) lists and browses surplus textiles with React, Express, and Firebase. [Open the demo](https://alanjoyes-ecotextile.onrender.com/).
- [Movie Booking](https://github.com/alanjoyes7/movie-booking) models film selection, seat booking, and simulated checkout. [Open the demo](https://alanjoyes-movie-booking.onrender.com/).
- [Student Dashboard](https://github.com/alanjoyes7/Decode-Internship) pairs Chart.js with JSON and MongoDB storage options. [Open the dashboard](https://alanjoyes-student-dashboard.onrender.com/).
- [Lifestyle-Based Health Pattern Discovery](https://github.com/alanjoyes7/lifestyle-longevity) explores self-reported patterns in public NHANES data. [Open the dashboard](https://alanjoyes-nhanes.onrender.com/).
- [Study Log](https://github.com/alanjoyes7/java-new) is a Java CLI that records study sessions and summarizes time by topic. [Get the Java release](https://github.com/alanjoyes7/java-new/releases/tag/v1.1.0).

</details>

## Say hi

If you try EchoMap on a particularly bumpy road, I’d love to see the replay. For projects and internships, reach me on [LinkedIn](https://www.linkedin.com/in/alan-joyes-2713aa338) or by [email](mailto:alan.joyes7@gmail.com).

<details>
<summary>Contribution activity</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/alanjoyes7/alanjoyes7/profile-snake/snake-dark.svg">
  <img width="100%" alt="An animated snake following my GitHub contribution grid" src="https://raw.githubusercontent.com/alanjoyes7/alanjoyes7/profile-snake/snake.svg">
</picture>

![Contribution streak](https://streak-stats.demolab.com/?user=alanjoyes7&theme=transparent&hide_border=true&ring=F66039&fire=F66039)

</details>
