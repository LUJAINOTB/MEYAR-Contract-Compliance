# MEYAR — AI-Powered Contract Compliance System

MEYAR is an AI-powered contract compliance system that helps organizations evaluate commercial contracts against Saudi regulations.

The platform allows users to upload contracts, extract contract content, retrieve relevant legal knowledge using RAG, analyze compliance risks with AI, and generate a compliance report with scores and actionable recommendations.

## Problem

Organizations rely heavily on contracts, but manual contract review is time-consuming, expensive, and difficult to scale. For small and medium businesses, continuous legal review may not always be accessible.

Non-compliant clauses can lead to legal, financial, and operational risks. MEYAR aims to make contract compliance review faster, more accessible, and easier to understand.

## Solution

MEYAR automates the contract compliance review process by combining document extraction, retrieval-augmented generation, and AI analysis.

The system identifies potential compliance violations, highlights legal risks, generates compliance scores, and provides practical recommendations to improve contract quality.

## How It Works

1. The user uploads a contract PDF.
2. The system extracts contract text using PyMuPDF.
3. Relevant legal references are retrieved from the legal knowledge base using RAG and ChromaDB.
4. The AI analyzes the contract against Saudi regulations.
5. The platform generates a compliance report with risks, scores, and recommendations.

## Key Features

- Contract PDF upload
- Contract text extraction
- Saudi legal knowledge base
- RAG-based legal retrieval
- AI-powered compliance analysis
- Compliance score generation
- Risk detection
- Actionable recommendations
- Modern React frontend
- FastAPI backend

## Tech Stack

- Python
- FastAPI
- React + Vite
- OpenAI API
- ChromaDB
- RAG
- PyMuPDF

## Architecture

Contract Upload → Content Extraction → Legal Knowledge Base → RAG Retrieval → AI Analysis → Compliance Report

## Future Roadmap

- Add support for more Saudi regulations
- Improve Arabic contract analysis
- Add source citations and confidence scores
- Compare contract versions
- Generate compliant clause suggestions
- Integrate with enterprise and government platforms
- Improve explainable AI for legal review

## Disclaimer

MEYAR is a prototype built for educational and project purposes. It is not a replacement for professional legal advice.
