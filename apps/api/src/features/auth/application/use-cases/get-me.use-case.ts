import { User } from '../../domain/entities/user';
import { UserRepository } from '../ports/user-repository.port';

export class GetMeUseCase {
    constructor(private readonly userRepository: UserRepository) {}

    execute(userId: string): Promise<User | null> {
        return this.userRepository.findById(userId);
    }
}
