import { EntityManager, IsNull } from 'typeorm';
import { User } from './user.Entity.js';
import { invitation } from '../employee/entities/invitation.entity.js';

export async function archiveUser(manager: EntityManager, user: User) {
  const oldEmail = user.email;

  await manager.update(
    User,
    { id: user.id },
    {
      removed_at: new Date(),
      email: null,
      password: null,
      googleId: null,
      verificationToken: null,
      resetPasswordToken: null,
      phoneNumber: null,
      isAccountVerified: false,
    },
  );

  // expire any invitation still waiting on the old address
  if (oldEmail) {
    await manager.update(
      invitation,
      { email: oldEmail, acceptedAt: IsNull() },
      { DateExperation: new Date() },
    );
  }
}