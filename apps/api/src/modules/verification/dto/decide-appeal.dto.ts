import { IsIn } from 'class-validator';

export class DecideAppealDto {
  @IsIn(['upheld', 'overturned'])
  outcome!: 'upheld' | 'overturned';
}
