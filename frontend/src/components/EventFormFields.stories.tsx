import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { demoCategories, demoLocations } from '../mocks/events'
import { storyEvent } from '../storybook/fixtures'
import { EMPTY_EVENT_FORM, toEventFormValues, validateEventForm } from './eventForm'
import { EventFormFields } from './EventFormFields'

const meta = {
  title: 'Composants/EventFormFields',
  component: EventFormFields,
  args: {
    values: EMPTY_EVENT_FORM,
    errors: {},
    onChange: fn(),
    locations: demoLocations,
    categories: demoCategories,
  },
  render: function Render(args) {
    const [values, setValues] = useState(args.values)
    return (
      <form className="event-form" style={{ maxWidth: '28rem' }} noValidate>
        <EventFormFields
          {...args}
          values={values}
          onChange={(name, value) => {
            setValues((current) => ({ ...current, [name]: value }))
            args.onChange(name, value)
          }}
        />
      </form>
    )
  },
} satisfies Meta<typeof EventFormFields>

export default meta
type Story = StoryObj<typeof meta>

export const Creation: Story = {
  name: 'Création (vide)',
}

export const Modification: Story = {
  args: { values: toEventFormValues(storyEvent()) },
}

/** Erreurs renvoyées par `validateEventForm` sur un formulaire vide. */
export const AvecErreurs: Story = {
  name: 'Avec erreurs',
  args: { errors: validateEventForm(EMPTY_EVENT_FORM) },
}

/** Le lieu actuel n'est plus proposé par l'API : il reste sélectionné. */
export const LieuRetire: Story = {
  name: 'Lieu retiré de la liste',
  args: {
    values: toEventFormValues(storyEvent({ location: { id: 'lieu-ferme', name: 'Salle fermée' } })),
    current: { location: { id: 'lieu-ferme', name: 'Salle fermée' }, category: demoCategories[0] },
  },
}
