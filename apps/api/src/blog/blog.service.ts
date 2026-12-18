import { Injectable, NotFoundException } from "@nestjs/common";
import { BlogPostStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { BlogQueryDto } from "./dto/blog-query.dto";

@Injectable()
export class BlogService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedPosts(query: BlogQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where: Prisma.BlogPostWhereInput = {
      status: BlogPostStatus.PUBLISHED,
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(query.tag ? { tags: { some: { tag: { slug: query.tag } } } } : {}),
      ...(query.contentType ? { contentType: query.contentType } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { excerpt: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImageUrl: true,
          contentType: true,
          readingTimeMinutes: true,
          publishedAt: true,
          author: {
            select: { id: true, fullName: true, avatarUrl: true },
          },
          category: {
            select: { id: true, name: true, slug: true },
          },
          tags: {
            select: {
              tag: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return {
      data: items.map((post) => ({
        ...post,
        tags: post.tags.map((item) => item.tag),
      })),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async findPublishedBySlug(slug: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        contentMd: true,
        coverImageUrl: true,
        contentType: true,
        status: true,
        readingTimeMinutes: true,
        publishedAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            department: true,
          },
        },
        category: {
          select: { id: true, name: true, slug: true },
        },
        tags: {
          select: {
            tag: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });

    if (!post || post.status !== BlogPostStatus.PUBLISHED) {
      throw new NotFoundException("Blog yazısı bulunamadı.");
    }

    return {
      ...post,
      tags: post.tags.map((item) => item.tag),
    };
  }

  async findCategories() {
    return this.prisma.blogCategory.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
      },
    });
  }

  async findTags() {
    return this.prisma.blogTag.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });
  }
}
