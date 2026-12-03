import { initBotId } from 'botid/client/core'

// Must cover every path that calls recordVote (lib/vote.ts), or real votes there are refused.
initBotId({
  protect: [
    { path: '/api/vote', method: 'POST' },
    { path: '/api/*/vote', method: 'POST' },
  ],
})
