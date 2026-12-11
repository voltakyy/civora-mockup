# CIVORA HTML Mockup (PEMDI Visual System + 9-Group IA)

High-fidelity interactive HTML/CSS/JS rebuild mockup for **CIVORA** (Connected Civic Ecosystem, Kota Semarang pilot), structured using the **Portal Layanan Digital (PEMDI)** visual architecture and organized around the canonical **9-group / 27-route** navigation tree.

## Live Preview & Repository

- **Live GitHub Pages:** https://voltakyy.github.io/civora-mockup/
- **Repository:** https://github.com/voltakyy/civora-mockup

## Information Architecture (9 Groups / 27 Routes)

1. **Dashboard**: `Overview`, `My Activity`, `Notifications`
2. **Report**: `Explore Reports`, `Create Report`, `My Reports`, `Report Details`
3. **Voice**: `Explore Aspirations`, `Create Proposal`, `Voting`, `Discussions`
4. **Community**: `Discover`, `My Communities`, `Community Feed`, `Events`
5. **Action**: `Campaigns`, `Volunteer Opportunities`, `My Activities`, `Impact`
6. **Explore**: `Public Map`, `Public Services`
7. **Insights**: `Analytics`, `Regional Insights`
8. **Transparency**: `Public Projects`, `Project Monitoring`
9. **Settings**: `Profile`, `Preferences`, `Security`

## Running Locally

Because the mockup uses static HTML, CSS, and ordered classic JavaScript files (`assets/data.js`, `assets/app/`, and `assets/pages/`), it can be served directly with any static server. Shared state and behavior live under `assets/app/`; each page renderer lives in its corresponding file under `assets/pages/`. Script order is defined in `index.html`.

```sh
npx serve .
```

All metrics and case records inside this mockup represent Kota Semarang pilot simulation scenarios for UI and information architecture review.
