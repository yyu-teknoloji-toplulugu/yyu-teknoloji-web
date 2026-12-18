import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import type { Request } from "express";
import {
  AuthenticatedUser,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { hashIp } from "../common/utils/slug.util";
import { AdminService } from "./admin.service";
import {
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from "./dto/admin-announcement.dto";
import { CreateEventDto, UpdateEventDto } from "./dto/admin-event.dto";
import {
  ListMembersQueryDto,
  UpdateMembershipStatusDto,
} from "./dto/admin-member.dto";
import { CreateBlogPostDto, UpdateBlogPostDto } from "./dto/blog-post.dto";
import { ReviewApplicationDto } from "./dto/review-application.dto";

@ApiTags("Admin CMS")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.EDITOR, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Admin paneli özet sayıları ve rol bazlı denetim kayıtları" })
  getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.adminService.getDashboardSummary(user);
  }

  @Get("blog/posts")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.EDITOR)
  @ApiOperation({ summary: "Admin/Editör blog yazılarını listele" })
  listBlogPosts(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    return this.adminService.listBlogPosts(user, query);
  }

  @Get("blog/posts/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.EDITOR)
  @ApiOperation({ summary: "ID ile admin/editör blog yazısı detayı" })
  getBlogPostById(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) postId: string,
  ) {
    return this.adminService.getBlogPostById(user, postId);
  }

  @Post("blog/posts")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.EDITOR)
  @ApiOperation({ summary: "Yeni blog yazısı veya taslak oluştur" })
  createBlogPost(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBlogPostDto,
    @Req() request: Request,
  ) {
    return this.adminService.createBlogPost(user, dto, hashIp(request.ip));
  }

  @Patch("blog/posts/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.EDITOR)
  @ApiOperation({ summary: "Blog yazısını güncelle veya yayın durumunu değiştir" })
  updateBlogPost(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) postId: string,
    @Body() dto: UpdateBlogPostDto,
    @Req() request: Request,
  ) {
    return this.adminService.updateBlogPost(
      user,
      postId,
      dto,
      hashIp(request.ip),
    );
  }

  @Delete("blog/posts/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Blog yazısını sil (Sadece Yönetim/Admin)" })
  deleteBlogPost(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) postId: string,
    @Req() request: Request,
  ) {
    return this.adminService.deleteBlogPost(user, postId, hashIp(request.ip));
  }

  @Get("events")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Admin etkinlik listesi" })
  listEvents(@Query() query: PaginationQueryDto) {
    return this.adminService.listEvents(query);
  }

  @Post("events")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Yeni etkinlik oluştur" })
  createEvent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateEventDto,
    @Req() request: Request,
  ) {
    return this.adminService.createEvent(user, dto, hashIp(request.ip));
  }

  @Patch("events/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Etkinliği güncelle" })
  updateEvent(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) eventId: string,
    @Body() dto: UpdateEventDto,
    @Req() request: Request,
  ) {
    return this.adminService.updateEvent(
      user,
      eventId,
      dto,
      hashIp(request.ip),
    );
  }

  @Delete("events/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Etkinliği sil (Sadece Yönetim/Admin)" })
  deleteEvent(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) eventId: string,
    @Req() request: Request,
  ) {
    return this.adminService.deleteEvent(user, eventId, hashIp(request.ip));
  }

  @Get("announcements")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Admin duyuru listesi" })
  listAnnouncements(@Query() query: PaginationQueryDto) {
    return this.adminService.listAnnouncements(query);
  }

  @Post("announcements")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Yeni duyuru yayınla" })
  createAnnouncement(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAnnouncementDto,
    @Req() request: Request,
  ) {
    return this.adminService.createAnnouncement(user, dto, hashIp(request.ip));
  }

  @Patch("announcements/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Duyuru içeriğini veya sabitleme durumunu güncelle" })
  updateAnnouncement(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) announcementId: string,
    @Body() dto: UpdateAnnouncementDto,
    @Req() request: Request,
  ) {
    return this.adminService.updateAnnouncement(
      user,
      announcementId,
      dto,
      hashIp(request.ip),
    );
  }

  @Delete("announcements/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Duyuruyu sil (Sadece Yönetim/Admin)" })
  deleteAnnouncement(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) announcementId: string,
    @Req() request: Request,
  ) {
    return this.adminService.deleteAnnouncement(
      user,
      announcementId,
      hashIp(request.ip),
    );
  }

  @Get("applications")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiOperation({ summary: "Üyelik ve komite başvurularını listele (KVKK rol kapsamlı)" })
  listApplications(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    return this.adminService.listApplications(user, query);
  }

  @Patch("applications/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Başvuruyu onayla veya reddet" })
  reviewApplication(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) applicationId: string,
    @Body() dto: ReviewApplicationDto,
    @Req() request: Request,
  ) {
    return this.adminService.reviewApplication(
      user,
      applicationId,
      dto,
      hashIp(request.ip),
    );
  }

  @Get("audit-logs")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Yönetici işlem kayıtlarını (Audit Log) listele" })
  listAuditLogs(@Query() query: PaginationQueryDto) {
    return this.adminService.listAuditLogs(query);
  }

  @Get("members")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Topluluk üyeliklerini ve istatistiklerini listele" })
  listMembers(@Query() query: ListMembersQueryDto) {
    return this.adminService.listMembers(query);
  }

  @Get("members/:id")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Üyelik detayını ve e-posta teslim kayıtlarını görüntüle" })
  getMemberDetail(@Param("id", ParseUUIDPipe) membershipId: string) {
    return this.adminService.getMemberDetail(membershipId);
  }

  @Post("members/invite-from-application/:applicationId")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({
    summary: "Onaylı mevcut üyelik başvurusu için aktivasyon daveti gönder",
  })
  inviteFromApplication(
    @CurrentUser() user: AuthenticatedUser,
    @Param("applicationId", ParseUUIDPipe) applicationId: string,
    @Req() request: Request,
  ) {
    return this.adminService.inviteFromApprovedApplication(
      user,
      applicationId,
      hashIp(request.ip),
    );
  }

  @Post("members/:id/resend-activation")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Üyelik aktivasyon bağlantısını yeniden gönder" })
  resendMemberActivation(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) membershipId: string,
    @Req() request: Request,
  ) {
    return this.adminService.resendMemberActivation(
      user,
      membershipId,
      hashIp(request.ip),
    );
  }

  @Patch("members/:id/status")
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Üyelik durumunu güncelle (ACTIVE, SUSPENDED, REVOKED)" })
  updateMembershipStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) membershipId: string,
    @Body() dto: UpdateMembershipStatusDto,
    @Req() request: Request,
  ) {
    return this.adminService.updateMembershipStatus(
      user,
      membershipId,
      dto,
      hashIp(request.ip),
    );
  }
}
