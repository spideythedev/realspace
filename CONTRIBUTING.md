# Contributing

Thanks for taking an interest in REALSPACE.

## Before changing code

Read the current implementation before changing it. Keep pull requests focused on one improvement or fix, and explain the problem the change addresses.

## Code

- Use JavaScript modules and the existing project conventions.
- Prefer clear names and direct control flow.
- Keep functions focused on one task.
- Avoid adding a dependency when the platform or Three.js already provides what is needed.
- Handle resources that need cleanup, including event listeners, geometries, materials, and renderers.
- Do not add comments that only restate the code. Explain decisions that would otherwise be difficult to infer.
- Keep rendering work out of the DOM interface code where practical.

## Documentation

- Describe behavior that exists in the repository.
- Include the command needed to reproduce a development or testing step.
- Use short sections and descriptive headings.
- Update the README when setup, controls, or project scope changes.

## Checks

Run these commands before submitting a change:

```sh
npm install
npm run build
```

If a change affects interaction or rendering, also test it in a browser at desktop and mobile viewport sizes.

## Pull requests

Include:

- What changed.
- Why the change is needed.
- How it was tested.
- Any known limitations.

Keep commits specific to the change they contain.
