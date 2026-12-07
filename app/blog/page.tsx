
import type { Metadata } from "next";
import Link from "next/link";
import { fetchBlogPosts } from "../services/blog.service";

export const metadata: Metadata = {
  title: "Travel Blog - Paymm",
  description:
    "Travel tips, destination guides, flight booking hacks, and more from Paymm.",
};

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: {
    url: string;
    alt: string;
  };
  category: {
    slug: string;
    name: string;
  };
  author: {
    name: string;
    role: string;
  };
  readingTimeMin: number;
  publishedAt: string;
}

interface PageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export default async function BlogPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const requestedPage = Number(params.page);

  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const limit = 6;

  const response = await fetchBlogPosts(page, limit);

  const posts: BlogPost[] = response?.data ?? [];

  const pagination = response?.pagination ?? {
    page,
    limit,
    total: 0,
    totalPages: 1,
    hasMore: false,
  };

  const currentPage = pagination.page;
  const totalPages = pagination.totalPages;

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, i) =>
      Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i
  );

  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-14 md:px-6 md:pb-20 md:pt-20">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-14">
          <span className="inline-flex  rounded-full bg-[#e6efff] px-3 py-1 text-xs font-bold  text-[#405bea]">
            Wanderlust Chronicles
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-6xl">
            The Paymm Travel Blog
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#596579]">
            Inspiration, guides, and stories to fuel your next journey. Discover
            the world with us.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block h-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#405bea]"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#e5eaf1] bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                <div className="aspect-[3/2] overflow-hidden bg-[#e9eef5]">
                  <img
                    src={post.coverImage.url}
                    alt={post.coverImage.alt}
                    loading="lazy"
                    className="h-full w-full  transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#667085]">
                    <span className="rounded-md bg-[#eef3ff] px-2 py-1 font-medium text-[#405bea]">
                      {post.category.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readingTimeMin} min read</span>
                  </div>

                  <h2 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-7 text-[#182230] transition-colors group-hover:text-[#405bea] sm:text-xl">
                    {post.title}
                  </h2>

                  <p className="mb-6 mt-3 line-clamp-3 text-sm leading-6 text-[#667085]">
                    {post.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#edf0f4] pt-4 text-xs">
                    <span className="truncate font-medium text-[#263246]">
                      {post.author.name}
                    </span>
                    <span className="shrink-0 text-[#98a2b3]">
                      {formatDate(post.publishedAt)}
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}

        </div>

        {/* Empty State */}
        {posts.length === 0 && (
          <div className="rounded-3xl border border-[#e5eaf1] bg-white py-16 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-[#182230]">
              No articles found
            </h2>
            <p className="mt-2 text-sm text-[#667085]">
              Check back soon for new travel guides.
            </p>
          </div>
        )}

        {/* Pagination */}
        {pagination.total > 0 && (
          <div className="mt-12 flex flex-col items-center gap-4">

            <nav
              aria-label="Blog pagination"
              className="flex flex-wrap items-center justify-center gap-2"
            >

              {/* Previous Button */}
              {currentPage > 1 ? (
                <Link
                  href={`/blog?page=${currentPage - 1}`}
                  aria-label="Previous page"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand/15 bg-white text-ink transition-colors hover:bg-brand-soft hover:text-brand"
                >
                  ‹
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-brand/10 text-ink-3 opacity-40"
                >
                  ‹
                </span>
              )}

              {/* Page Numbers */}
              {pageNumbers.map((pageNumber) => (
                <Link
                  key={pageNumber}
                  href={`/blog?page=${pageNumber}`}
                  aria-current={
                    currentPage === pageNumber
                      ? "page"
                      : undefined
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                    currentPage === pageNumber
                      ? "bg-brand text-white"
                      : "border border-brand/15 bg-white text-ink hover:bg-brand-soft hover:text-brand"
                  }`}
                >
                  {pageNumber}
                </Link>
              ))}

              {/* Next Button */}
              {currentPage < totalPages ? (
                <Link
                  href={`/blog?page=${currentPage + 1}`}
                  aria-label="Next page"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand/15 bg-white text-ink transition-colors hover:bg-brand-soft hover:text-brand"
                >
                  ›
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-brand/10 text-ink-3 opacity-40"
                >
                  ›
                </span>
              )}

            </nav>

            {/* Results Count */}
            <p className="text-sm text-ink-3">
              Showing {(currentPage - 1) * pagination.limit + 1}
              {"–"}
              {Math.min(
                currentPage * pagination.limit,
                pagination.total
              )}{" "}
              of {pagination.total} articles
            </p>

          </div>
        )}

      </section>
    </main>
  );
}
