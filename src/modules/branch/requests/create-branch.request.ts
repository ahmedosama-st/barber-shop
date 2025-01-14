import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

class CreateBranchProps extends PickType(BranchDto, []) {}

export class CreateBranchRequest extends IntersectionType(
  CreateBranchProps,
  BranchDto,
) {}
