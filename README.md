# Travone Butler — Digital Resume

An interactive digital resume for **Travone Butler**, Frontend Developer and Cybersecurity Analyst in training, based in Houston, TX.

This isn't a PDF. It's a working Angular application — the resume *is* the portfolio piece: a responsive, component-driven front end with an AI agent endpoint that can answer questions about my background.

## What it demonstrates

- **Angular 21** application architecture (standalone components, TypeScript throughout)
- **Tailwind CSS** utility-first styling, fully responsive layout
- **Serverless AI integration** — the UI calls `POST /api/agent` with a prompt and system instruction and renders the response; no API keys live in the client
- Clean separation between presentation, data, and the agent layer

## Stack

Angular 21 · TypeScript 5.9 · Tailwind CSS · RxJS · Vite

## Run it locally

**Prerequisites:** Node.js

```bash
npm install
npm run dev        # ng serve — development server
npm run build      # production build
```

The agent endpoint must be configured server-side with a service account; the client never holds credentials.

## About me

I build and maintain production websites for real businesses — **Levite.live**, **Xcellent1LawnCare.com**, and **Grandees.net** — and I'm completing a Cybersecurity Analyst Program (CompTIA CySA+ track) through InfoTech Learning Center under VA VET TEC 2.0. Founder of **Adriatic Neural Network LLC**; open-source security tooling ships under **Levite Labs**.

US Navy veteran · Houston, TX
