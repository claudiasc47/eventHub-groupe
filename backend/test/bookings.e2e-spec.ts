import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { Booking } from '../src/bookings/booking.entity';
import { Category } from '../src/categories/category.entity';
import { Event } from '../src/events/event.entity';
import { Location } from '../src/locations/location.entity';
import { User, UserRole } from '../src/users/user.entity';

interface LoginResponseBody {
  access_token: string;
}

interface EventResponseBody {
  id: string;
  remainingSeats: number;
}

interface BookingResponseBody {
  id: string;
  status: string;
}

describe('Bookings E2E & Concurrency (#106 / #121)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  const password = 'Password123!';
  let organizerToken: string;
  let userAToken: string;
  let userBToken: string;
  let locationId: string;
  let categoryId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    // On reproduit la config du main.ts (préfixe /api + validation DTO)
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    // On applique les migrations TypeORM pour avoir le schéma exact en base
    dataSource = moduleFixture.get(DataSource);
    await dataSource.runMigrations();

    // Remise à zéro des données de test pour garder le test répétable
    await dataSource.createQueryBuilder().delete().from(Booking).execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(Event)
      .where("name LIKE 'E2E Test Event%'")
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(User)
      .where("email LIKE 'e2e-%@eventhub.local'")
      .execute();

    const userRepo = dataSource.getRepository(User);
    const locationRepo = dataSource.getRepository(Location);
    const categoryRepo = dataSource.getRepository(Category);

    let location = await locationRepo.findOne({
      where: { name: 'Salle E2E Test' },
    });
    if (!location) {
      location = await locationRepo.save(
        locationRepo.create({
          name: 'Salle E2E Test',
          address: '10 Rue des Tests',
          city: 'Paris',
        }),
      );
    }
    locationId = location.id;

    let category = await categoryRepo.findOne({
      where: { name: 'Conférence E2E' },
    });
    if (!category) {
      category = await categoryRepo.save(
        categoryRepo.create({ name: 'Conférence E2E' }),
      );
    }
    categoryId = category.id;

    // Création d'un organisateur et de deux participants déjà vérifiés
    const passwordHash = await bcrypt.hash(password, 10);
    const verifiedAt = new Date();

    await userRepo.save([
      userRepo.create({
        email: 'e2e-orga@eventhub.local',
        passwordHash,
        pseudo: 'e2e_orga',
        firstName: 'Orga',
        lastName: 'Test',
        role: UserRole.ORGANIZER,
        emailVerifiedAt: verifiedAt,
      }),
      userRepo.create({
        email: 'e2e-user-a@eventhub.local',
        passwordHash,
        pseudo: 'e2e_alice',
        firstName: 'Alice',
        lastName: 'Test',
        role: UserRole.PARTICIPANT,
        emailVerifiedAt: verifiedAt,
      }),
      userRepo.create({
        email: 'e2e-user-b@eventhub.local',
        passwordHash,
        pseudo: 'e2e_bob',
        firstName: 'Bob',
        lastName: 'Test',
        role: UserRole.PARTICIPANT,
        emailVerifiedAt: verifiedAt,
      }),
    ]);

    const [orgaLogin, userALogin, userBLogin] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'e2e-orga@eventhub.local', password })
        .expect(200),
      request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'e2e-user-a@eventhub.local', password })
        .expect(200),
      request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'e2e-user-b@eventhub.local', password })
        .expect(200),
    ]);

    organizerToken = (orgaLogin.body as LoginResponseBody).access_token;
    userAToken = (userALogin.body as LoginResponseBody).access_token;
    userBToken = (userBLogin.body as LoginResponseBody).access_token;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('protège les favoris et valide les identifiants', async () => {
    const api = request(app.getHttpServer());
    const path = '/api/users/me/favorites';
    await api.get(path).expect(401);
    await api.put(path + '/invalid').expect(401);
    await api.delete(path + '/invalid').expect(401);
    await api
      .put(path + '/invalid')
      .auth(userAToken, { type: 'bearer' })
      .expect(400);
    await api
      .delete(path + '/invalid')
      .auth(userAToken, { type: 'bearer' })
      .expect(400);
  });

  it('isole les favoris, exclut les brouillons et empêche les doublons concurrents', async () => {
    const api = request(app.getHttpServer());
    const path = '/api/users/me/favorites';
    const created = await api
      .post('/api/events')
      .auth(organizerToken, { type: 'bearer' })
      .send({
        name: 'E2E Test Event - Favoris',
        startDate: new Date(Date.now() + 86400000).toISOString(),
        endDate: new Date(Date.now() + 90000000).toISOString(),
        capacity: 5,
        locationId,
        categoryId,
      })
      .expect(201);
    const { id } = created.body as EventResponseBody;
    const url = path + '/' + id;
    const add = () => api.put(url).auth(userAToken, { type: 'bearer' });
    const remove = (token: string) =>
      api.delete(url).auth(token, { type: 'bearer' });
    const list = (token: string) =>
      api.get(path).auth(token, { type: 'bearer' });
    await add().expect(404);
    await api
      .patch('/api/events/' + id)
      .auth(organizerToken, { type: 'bearer' })
      .send({ status: 'PUBLISHED' })
      .expect(200);
    await Promise.all([add().expect(204), add().expect(204)]);
    await list(userBToken).expect(200, []);
    await remove(userBToken).expect(204);
    const result = await list(userAToken).expect(200);
    expect(result.body).toEqual([
      expect.objectContaining({ id, status: 'PUBLISHED', remainingSeats: 5 }),
    ]);
    await dataSource.getRepository(Event).update(id, { status: 'SUSPENDED' });
    await list(userAToken).expect(200, []);
    await add().expect(404);
    await remove(userAToken).expect(204);
    await remove(userAToken).expect(204);
    await dataSource.getRepository(Event).update(id, { status: 'PUBLISHED' });
    await list(userAToken).expect(200, []);
  });

  it('prevents overbooking on concurrent requests for the last seat (201 vs 409) and keeps cancellation idempotent', async () => {
    const startDate = new Date(Date.now() + 86_400_000).toISOString();
    const endDate = new Date(Date.now() + 90_000_000).toISOString();

    // 1. Création et publication d'un événement avec une seule place dispo
    const createEventRes = await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'E2E Test Event - Dernière place',
        description: 'Test concurrence réservation',
        startDate,
        endDate,
        capacity: 1,
        locationId,
        categoryId,
      })
      .expect(201);

    const eventId = (createEventRes.body as EventResponseBody).id;

    await request(app.getHttpServer())
      .patch(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'PUBLISHED' })
      .expect(200);

    // 2. Deux participants réservent en parallèle la dernière place (Promise.all)
    // Une seule requête doit passer (201) et l'autre doit être rejetée (409)
    const [resA, resB] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/events/${eventId}/bookings`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ quantity: 1 }),
      request(app.getHttpServer())
        .post(`/api/events/${eventId}/bookings`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ quantity: 1 }),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const winnerRes = resA.status === 201 ? resA : resB;
    const winnerToken = resA.status === 201 ? userAToken : userBToken;
    const bookingId = (winnerRes.body as BookingResponseBody).id;

    const eventAfterBooking = await request(app.getHttpServer())
      .get(`/api/events/${eventId}`)
      .expect(200);
    expect((eventAfterBooking.body as EventResponseBody).remainingSeats).toBe(
      0,
    );

    const myBookings = await request(app.getHttpServer())
      .get('/api/me/bookings')
      .set('Authorization', `Bearer ${winnerToken}`)
      .expect(200);
    const bookingsList = myBookings.body as BookingResponseBody[];
    expect(bookingsList).toHaveLength(1);
    expect(bookingsList[0].id).toBe(bookingId);
    expect(bookingsList[0].status).toBe('CONFIRMED');

    // 3. Double annulation simultanée puis répétée : doit rester idempotente
    const [cancel1, cancel2] = await Promise.all([
      request(app.getHttpServer())
        .patch(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${winnerToken}`),
      request(app.getHttpServer())
        .patch(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${winnerToken}`),
    ]);

    expect(cancel1.status).toBe(200);
    expect(cancel2.status).toBe(200);
    expect((cancel2.body as BookingResponseBody).status).toBe('CANCELLED');

    await request(app.getHttpServer())
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .expect(200);

    // Le stock doit revenir exactement à 1 (sans double incrémentation)
    const eventAfterCancel = await request(app.getHttpServer())
      .get(`/api/events/${eventId}`)
      .expect(200);
    expect((eventAfterCancel.body as EventResponseBody).remainingSeats).toBe(1);
  });
});
