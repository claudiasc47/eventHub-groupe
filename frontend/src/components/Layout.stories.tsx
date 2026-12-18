import type { Meta, StoryObj } from '@storybook/react-vite'
import { Route, Routes } from 'react-router'
import { expect, userEvent, within } from 'storybook/test'
import { sessionAs } from '../storybook/session'
import { Layout } from './Layout'

function Page({ title }: { title: string }) {
  return (
    <section className="state-panel">
      <h1>{title}</h1>
      <p>Contenu de la page affichée sous l’en-tête.</p>
    </section>
  )
}

const meta = {
  title: 'Composants/Layout',
  component: Layout,
  parameters: { layout: 'fullscreen' },
  beforeEach: sessionAs(null),
  render: () => (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Page title="Catalogue" />} />
        <Route path="login" element={<Page title="Connexion" />} />
      </Route>
    </Routes>
  ),
} satisfies Meta<typeof Layout>

export default meta
type Story = StoryObj<typeof meta>

export const Visiteur: Story = {}

export const Participant: Story = {
  beforeEach: sessionAs('participant'),
}

/** Ajoute « Mes événements », « Statistiques » et « Créer un événement ». */
export const Organisateur: Story = {
  beforeEach: sessionAs('organizer'),
}

/** Ajoute « Modération » et « Utilisateurs ». */
export const Administrateur: Story = {
  beforeEach: sessionAs('admin'),
}

/** La navigation passe sous le logo sur petit écran. */
export const Mobile: Story = {
  beforeEach: sessionAs('organizer'),
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Deconnexion: Story = {
  name: 'Déconnexion',
  beforeEach: sessionAs('participant'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Se déconnecter' }))
    await expect(await canvas.findByRole('heading', { name: 'Connexion' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Inscription' })).toBeVisible()
  },
}
