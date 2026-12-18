import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { BlogService } from "./blog.service";
import { BlogQueryDto } from "./dto/blog-query.dto";

@ApiTags("Blog")
@Controller("blog")
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get("posts")
  @ApiOperation({ summary: "Yayınlanmış blog yazılarını listele ve filtrele" })
  findAll(@Query() query: BlogQueryDto) {
    return this.blogService.findPublishedPosts(query);
  }

  @Get("categories")
  @ApiOperation({ summary: "Blog kategorilerini listele" })
  findCategories() {
    return this.blogService.findCategories();
  }

  @Get("tags")
  @ApiOperation({ summary: "Blog etiketlerini listele" })
  findTags() {
    return this.blogService.findTags();
  }

  @Get("posts/:slug")
  @ApiOperation({ summary: "Slug ile yayınlanmış blog yazısı detayı" })
  findBySlug(@Param("slug") slug: string) {
    return this.blogService.findPublishedBySlug(slug);
  }
}
