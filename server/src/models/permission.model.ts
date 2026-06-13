import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  IsUUID,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { Menu } from '@/models/menu.model';
import { Role } from '@/models/role.model';
import type { PermissionAttributes } from '@/utils/types/system';

@Table({ tableName: 'permission' })
export class Permission
  extends Model<PermissionAttributes, PermissionAttributes>
  implements PermissionAttributes {
  @IsUUID(4)
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    comment: '权限id',
  })
  permission_id: string;

  //角色id
  @IsUUID(4)
  @ForeignKey(() => Role)
  @Column({ type: DataType.UUID, comment: '角色id' })
  role_id: string;

  //菜单id
  @IsUUID(4)
  @ForeignKey(() => Menu)
  @Column({ type: DataType.UUID, comment: '菜单id' })
  menu_id: string;

  @BelongsTo(() => Role, { constraints: false })
  roleInfo: Role;

  @BelongsTo(() => Menu, { constraints: false })
  menuInfo: Menu;
}
