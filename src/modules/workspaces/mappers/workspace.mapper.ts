import { Workspace } from '../../../database/entities/workspace.entity';
import { WorkspaceResponseDto } from '../dto/responses/workspace-response.dto';

export class WorkspaceMapper {
  static toResponseDto(workspace: Workspace): WorkspaceResponseDto {
    return {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      logo: workspace.logo || null,
      active: workspace.active,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
  }
}
