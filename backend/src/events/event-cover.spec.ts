import { validateSync } from 'class-validator';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EVENT_COVERS } from './event-cover';

describe.each([CreateEventDto, UpdateEventDto])('%p', (Dto) => {
  function errors(cover: unknown) {
    return validateSync(Object.assign(new Dto(), { cover })).filter(
      (error) => error.property === 'cover',
    );
  }

  it('accepts the available covers and an automatic selection', () => {
    for (const cover of [...EVENT_COVERS, undefined, null]) {
      expect(errors(cover)).toHaveLength(0);
    }
  });

  it('rejects external URLs, paths and unsupported values', () => {
    for (const cover of ['https://example.org/photo.jpg', '../concert', 'other', 1, ['concert']]) {
      expect(errors(cover)).toHaveLength(1);
    }
  });
});
