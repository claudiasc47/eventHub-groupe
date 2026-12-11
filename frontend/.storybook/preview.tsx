import type { Preview } from '@storybook/react-vite'
import type { RequestHandler } from 'msw'
import { MemoryRouter } from 'react-router'
import { createStoryHandlers } from '../src/storybook/mockHandlers'
import '../src/index.css'
import '../src/design.css'

let networkReady: Promise<void> | undefined

// Mocks réinitialisés à chaque story ; parameters.msw.handlers passe avant ceux de démo.
async function mockNetwork(storyHandlers: RequestHandler[]) {
  const { network } = await import('virtual:msw')
  networkReady ??= (async () => {
    network.configure({ handlers: [], onUnhandledFrame: 'bypass' })
    await network.enable()
  })()
  await networkReady
  network.resetHandlers(...storyHandlers, ...createStoryHandlers())
}

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      description: 'Thème de l’application',
      toolbar: {
        title: 'Thème',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Clair' },
          { value: 'dark', title: 'Sombre' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    a11y: { test: 'todo' },
    router: { initialEntries: ['/'] },
  },
  loaders: [
    async ({ parameters }) => {
      const msw = parameters.msw as { handlers?: RequestHandler[] } | undefined
      await mockNetwork(msw?.handlers ?? [])
      return {}
    },
  ],
  decorators: [
    (Story, { globals, parameters }) => {
      document.documentElement.dataset.theme = globals.theme === 'dark' ? 'dark' : 'light'
      document.documentElement.lang = 'fr'
      const router = parameters.router as { initialEntries: string[] }
      return (
        <MemoryRouter initialEntries={router.initialEntries}>
          <Story />
        </MemoryRouter>
      )
    },
  ],
}

export default preview
