import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ThemeButton } from './ThemeButton'

/** Le bouton change aussi le thème de la story ; le sélecteur de la barre d'outils le remet. */
const meta = {
  title: 'Composants/ThemeButton',
  component: ThemeButton,
} satisfies Meta<typeof ThemeButton>

export default meta
type Story = StoryObj<typeof meta>

export const DepuisLeThemeClair: Story = {
  name: 'Depuis le thème clair',
  globals: { theme: 'light' },
}

export const DepuisLeThemeSombre: Story = {
  name: 'Depuis le thème sombre',
  globals: { theme: 'dark' },
}

export const Bascule: Story = {
  globals: { theme: 'light' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Activer le thème sombre' }))
    await expect(document.documentElement.dataset.theme).toBe('dark')
    await expect(canvas.getByRole('button', { name: 'Activer le thème clair' })).toBeVisible()
  },
}
