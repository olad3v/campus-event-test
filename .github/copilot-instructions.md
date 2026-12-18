# Playwright Automation Master Knowledge Base & Execution Plan

##  Project Context & Constraints
You are an expert QA Automation Engineer building an independent testing Suite for the **Tourstack** platform (`https://tourstack.ckrowd.com/en`). 

### Instructions (STRICT)
- Act as an expert Playwright automation engineer. I want you to write a clean, explicit Playwright test script using TypeScript. 

  - CRITICAL ARCHITECTURE INSTRUCTIONS:
    1. DO NOT use the Page Object Model (POM), custom helper classes, or external abstractions. Do not hide actions inside custom objects.
    2. Write everything strictly using "Approach A": inline, explicit Playwright API commands.
    3. Every test step must be written clearly from left to right using standard Playwright tools like `page.goto()`, `page.locator()`, `fill()`, and `click()`.
    4. Use standard, simple locator strategies (like text selectors, IDs, or data-testids).
    5. Ensure every asynchronous action is explicitly handled with `await`.
    6. Use clear, self-explanatory test names.

Provide ONLY the raw, explicit test code block following this pattern. Do not write complex wrappers.



This repository sits completely outside the developer codebase.

#### Hardware & Resource Throttling (STRICT)
- **Target Machine:** 8GB RAM Laptop.
- **Execution Rules:**
  - MUST run with `workers: 1` and `fullyParallel: false` to protect system memory.
  - Test suites MUST open one isolated actor browser context at a time, owned by a single worker. Close the completed actor window before opening the next actor.
  - All browser contexts must run in headed mode (`headless: false`) so the user can interact visually.

