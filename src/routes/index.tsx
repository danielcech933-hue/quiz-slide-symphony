import { createFileRoute, redirect } from '@tanstack/react-router';

// The presenter console moved to /show/vim. Until the Slide Studio dashboard is built here,
// / forwards there and keeps the query string, so older presenter and projector links still work.
export const Route = createFileRoute('/')({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/show/vim${location.searchStr}` });
  },
});
