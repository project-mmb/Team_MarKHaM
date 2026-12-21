## Application structure
- Use the root route for the shared header, footer and Android-style bottom navigation so all content routes retain the same shell.
- Keep static demonstration data and the metadata helper in src/lib/markham-data.ts; no backend or browser persistence is used in this frontend-only prototype.
- Use src/components/markham for shared listing and shell UI, and src/styles.css for semantic visual tokens and layouts.
- Treat listing, pricing, safety and neighbourhood metrics as illustrative, not verified real-world data; mark them accordingly.
