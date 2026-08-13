import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, User } from 'lucide-react';
import { blogService } from '../services/blogService';
import { useBlogContext } from '../context/BlogContext';
import type { Blog } from '../types/blog';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import './BlogDetail.css';

const DEFAULT_AUTHOR_NAME = 'CrossIndia Cruises';
const DEFAULT_AUTHOR_BIO = "Crossindia Cruises is dedicated to creating immersive river and coastal travel experiences across India, combining expert planning, curated itineraries, and exceptional customer care to showcase the country's most remarkable waterways.";

const BlogDetail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const { blogs } = useBlogContext();
    const [post, setPost] = useState<Blog | null>(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    useEffect(() => {
        if (!slug || slug === 'undefined') {
            const t = setTimeout(() => {
                setPost(null);
                setLoading(false);
            }, 0);
            return () => clearTimeout(t);
        }
        const fromContext = blogs.find(b => (b.slug ?? String(b.id)) === slug);
        if (fromContext) {
            setPost(fromContext);
            setLoading(false);
            setFetchError(null);
            return;
        }
        setLoading(true);
        setFetchError(null);
        const fetchBySlug = () => blogService.getBySlug(slug);
        const fetchById = () => blogService.getById(Number(slug));
        const isNumeric = /^\d+$/.test(slug);
        let cancelled = false;
        fetchBySlug().then(({ data, error }) => {
            if (cancelled) return;
            if (data) {
                setPost(data);
                setFetchError(null);
                setLoading(false);
            } else if (isNumeric) {
                return fetchById().then(({ data: idData, error: idError }) => {
                    if (cancelled) return;
                    setPost(idData || null);
                    setFetchError(idError);
                    setLoading(false);
                });
            } else {
                setPost(null);
                setFetchError(error);
                setLoading(false);
            }
        }).catch(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [slug, blogs]);

    if (loading) {
        return (
            <>
                <TopBar />
                <Navbar />
                <div className="blog-detail-page">
                    <div className="blog-detail-loading">
                        <p>Loading article...</p>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    if (fetchError || !post) {
        return (
            <>
                <SEO title="Post Not Found" description="This blog post could not be found." url="/blog" noindex />
                <TopBar />
                <Navbar />
                <div className="blog-detail-page">
                    <div className="blog-detail-not-found">
                        <h2>Post not found</h2>
                        <Link to="/blog">Back to Blog</Link>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    const authorDisplay = post.author?.trim() || DEFAULT_AUTHOR_NAME;
    const authorBio = post.aboutAuthor?.trim() || DEFAULT_AUTHOR_BIO;
    
    let postImage = post.image ? (post.image.startsWith('http') ? post.image : `https://crossindiacruises.com${post.image.startsWith('/') ? '' : '/'}${post.image}`) : '';
    
    // Explicit override for the requested blog OG image
    if (post.slug === 'back-to-where-it-started-but-with-a-difference' || post.title.includes('Back to Where It Started') || post.id === 17) {
        postImage = 'https://crossindiacruises.com/pirates2.png';
    }
    
    const postSlug = post.slug ?? String(post.id);
    const postUrl = `https://crossindiacruises.com/blog/${postSlug}`;
    const relatedPosts = blogs.filter(p => (p.slug ?? String(p.id)) !== postSlug).slice(0, 3);

    return (
        <>
            <SEO
                title={`${post.title} | CrossIndia Cruises Blog`}
                description={post.excerpt || `Read ${post.title} on CrossIndia Cruises blog. Get expert cruise travel tips, verified destination guides, and authentic stories about Mumbai-Goa coastal cruises, Kerala backwater experiences, Ganges river journeys, Andaman island adventures, Lakshadweep escapes, and more. Book verified cruises instantly.`}
                keywords={`${post.category}, ${post.title}, cruise blog india, mumbai to goa cruise guide, kerala backwater travel, river cruise tips, cruise travel guide, india cruise destinations, cruise booking tips, cruise experience, cruise stories, cruise travel blog, indian waterways, cruise destinations guide`}
                image={postImage}
                url={`/blog/${postSlug}`}
                type="article"
                author={authorDisplay}
                publishedTime={post.date}
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Blog', url: '/blog' },
                    { name: post.title, url: `/blog/${postSlug}` }
                ]}
                person={{
                    name: authorDisplay,
                    jobTitle: 'Travel Writer & Cruise Expert',
                    image: 'https://crossindiacruises.com/logo.png',
                    sameAs: []
                }}
                mainEntity={{
                    '@type': 'BlogPosting',
                    headline: post.title,
                    description: post.excerpt,
                    image: {
                        '@type': 'ImageObject',
                        url: postImage,
                        width: 1200,
                        height: 630
                    },
                    datePublished: post.date,
                    dateModified: post.date,
                    author: {
                        '@type': 'Person',
                        name: authorDisplay,
                        jobTitle: 'Travel Writer & Cruise Expert'
                    },
                    publisher: {
                        '@type': 'Organization',
                        name: 'CrossIndia Cruises',
                        logo: {
                            '@type': 'ImageObject',
                            url: 'https://crossindiacruises.com/logo.png',
                            width: 200,
                            height: 200
                        }
                    },
                    mainEntityOfPage: {
                        '@type': 'WebPage',
                        '@id': postUrl
                    },
                    articleSection: post.category,
                    keywords: `${post.category}, ${post.title}, cruise blog india, mumbai to goa cruise guide, kerala backwater travel, river cruise tips, cruise travel guide, india cruise destinations, cruise booking tips, cruise experience, cruise stories, cruise travel blog, indian waterways, cruise destinations guide`,
                    wordCount: post.content?.length || 0,
                    inLanguage: 'en-US'
                }}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'BlogPosting',
                    headline: post.title,
                    description: post.excerpt,
                    image: postImage,
                    datePublished: post.date,
                    dateModified: post.date,
                    author: {
                        '@type': 'Person',
                        name: authorDisplay
                    },
                    publisher: {
                        '@type': 'Organization',
                        name: 'CrossIndia Cruises',
                        logo: {
                            '@type': 'ImageObject',
                            url: 'https://crossindiacruises.com/logo.png'
                        }
                    },
                    mainEntityOfPage: {
                        '@type': 'WebPage',
                        '@id': postUrl
                    },
                    articleSection: post.category,
                    keywords: `${post.category}, ${post.title}, cruise blog india, mumbai to goa cruise guide, kerala backwater travel, river cruise tips, cruise travel guide, india cruise destinations, cruise booking tips, cruise experience, cruise stories, cruise travel blog, indian waterways, cruise destinations guide`
                }}
            />
            <TopBar />
            <Navbar />

            <main className="blog-detail-page">
                {/* Dynamic Hero Section */}
                <section
                    className="blog-detail-hero"
                    style={{
                        backgroundImage: post.image
                            ? `linear-gradient(rgba(17, 19, 39, 0.3), rgba(17, 19, 39, 0.5)), url(${post.image})`
                            : 'linear-gradient(135deg, #1a2332 0%, #284b63 50%, #3c6e71 100%)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <div className="blog-detail-hero-content">
                        <span className="blog-detail-category-badge">{post.category}</span>
                        <h1 className="blog-detail-hero-title">{post.title}</h1>

                        <div className="blog-detail-hero-meta">
                            <div className="meta-item">
                                <Calendar size={18} />
                                <span>{post.date}</span>
                            </div>
                            <div className="meta-item">
                                <Clock size={18} />
                                <span>{post.readTime}</span>
                            </div>
                            <div className="meta-item">
                                <User size={18} />
                                <span>By {authorDisplay}</span>
                            </div>
                        </div>
                    </div>

                    {/* <div className="blog-hero-divider">
                        <img src={tornPaperDivider} alt="divider" className="divider-img" />
                    </div> */}
                </section>

                <section className="blog-detail-section">
                    <div className="blog-detail-container">
                        <div className="blog-content-wrapper shadow-premium">
                            {(() => {
                                const isPiratesBlog =
                                    post.slug === 'back-to-where-it-started-but-with-a-difference' ||
                                    post.title.includes('Back to Where It Started') ||
                                    post.id === 17;

                                if (!isPiratesBlog) {
                                    return <article className="blog-main-content" dangerouslySetInnerHTML={{ __html: post.content }} />;
                                }

                                // Inject rich UI elements into content at specific heading anchors
                                const bannerHtml = `
                                    <div class="blog-hero-image-banner">
                                        <img src="/pirates1.png" alt="Pirates Party Adventure – The Crew" class="blog-inline-img-full" />
                                        <p class="blog-img-caption">⚓ The crew gears up for an unforgettable adventure on the water</p>
                                    </div>`;

                                const pullQuote1 = `
                                    <blockquote class="blog-pull-quote">
                                        <span class="blog-pull-quote-mark">"</span>
                                        The best ideas refuse to disappear. They wait patiently until the team is stronger, wiser, and better prepared.
                                        <span class="blog-pull-quote-mark">"</span>
                                    </blockquote>`;

                                const imageDuo = `
                                    <div class="blog-image-duo">
                                        <figure class="blog-image-duo-item">
                                            <img src="/pirates.png" alt="Pirates Party – On the Water" class="blog-inline-img" />
                                            <figcaption>Setting sail through India's hidden waterways</figcaption>
                                        </figure>
                                        <figure class="blog-image-duo-item">
                                            <img src="/pirates5.png" alt="Pirates Party – The Experience" class="blog-inline-img" />
                                            <figcaption>Celebrations under the open sky</figcaption>
                                        </figure>
                                    </div>`;

                                const featureCards = `
                                    <div class="blog-feature-cards">
                                        <div class="blog-feature-card">
                                            <span class="blog-feature-card-icon">🗺️</span>
                                            <strong>Disciplined Planning</strong>
                                            <p>Ensuring every detail is meticulously organized for a seamless experience.</p>
                                        </div>
                                        <div class="blog-feature-card">
                                            <span class="blog-feature-card-icon">🌿</span>
                                            <strong>Sustainable Growth</strong>
                                            <p>Building a model that respects both the environment and our community.</p>
                                        </div>
                                        <div class="blog-feature-card">
                                            <span class="blog-feature-card-icon">⭐</span>
                                            <strong>Customer-Centric Design</strong>
                                            <p>Putting the guest experience at the heart of everything we do.</p>
                                        </div>
                                    </div>`;

                                const pullQuote2 = `
                                    <blockquote class="blog-pull-quote blog-pull-quote--teal">
                                        <span class="blog-pull-quote-mark">"</span>
                                        Sometimes, the most extraordinary adventures are not the ones that begin perfectly—they are the ones that survive every storm and continue sailing with pride.
                                        <span class="blog-pull-quote-mark">"</span>
                                    </blockquote>`;

                                const bookBtn = `
                                    <p style="text-align:center;margin-top:40px;">
                                        <a href="https://crossindiacruises.com/itinerary/pirates-party-1-day-tour" class="blog-book-btn" target="_blank" rel="noopener noreferrer">Enquire now</a>
                                    </p>`;

                                // Splice HTML after key heading markers
                                let html = post.content;

                                // After first </p> block (intro), add banner
                                const firstParaEnd = html.indexOf('</p>');
                                if (firstParaEnd !== -1) {
                                    const secondParaEnd = html.indexOf('</p>', firstParaEnd + 1);
                                    if (secondParaEnd !== -1) {
                                        html = html.slice(0, secondParaEnd + 4) + bannerHtml + html.slice(secondParaEnd + 4);
                                    }
                                }

                                // After "The Original Vision" section's last para, add pull quote 1
                                const visionMarker = html.toLowerCase().indexOf('then, reality arrived') !== -1
                                    ? html.indexOf('Then, reality arrived')
                                    : html.toLowerCase().indexOf('then reality arrived') !== -1
                                    ? html.indexOf('then reality arrived')
                                    : -1;
                                if (visionMarker !== -1) {
                                    const afterVision = html.indexOf('</p>', visionMarker);
                                    if (afterVision !== -1) {
                                        html = html.slice(0, afterVision + 4) + pullQuote1 + html.slice(afterVision + 4);
                                    }
                                }

                                // After "Navigating the Storm" section's last para, add image duo
                                const stormMarker = html.toLowerCase().indexOf('ideas refuse to disappear');
                                if (stormMarker !== -1) {
                                    const afterStorm = html.indexOf('</p>', stormMarker);
                                    if (afterStorm !== -1) {
                                        html = html.slice(0, afterStorm + 4) + imageDuo + html.slice(afterStorm + 4);
                                    }
                                }

                                // After "Returning with Purpose" heading intro para, add feature cards
                                const purposeMarker = html.toLowerCase().indexOf('vastly stronger foundations');
                                if (purposeMarker !== -1) {
                                    const afterPurpose = html.indexOf('</p>', purposeMarker);
                                    if (afterPurpose !== -1) {
                                        html = html.slice(0, afterPurpose + 4) + featureCards + html.slice(afterPurpose + 4);
                                    }
                                }

                                // Before last paragraph or after "survive every storm" sentence, add pull quote 2
                                const stormQuoteMarker = html.toLowerCase().indexOf('survive every storm');
                                if (stormQuoteMarker !== -1) {
                                    const afterQ = html.indexOf('</p>', stormQuoteMarker);
                                    if (afterQ !== -1) {
                                        html = html.slice(0, afterQ + 4) + pullQuote2 + html.slice(afterQ + 4);
                                    }
                                }

                                // Append Book Now button if not already in content
                                if (!html.includes('blog-book-btn')) {
                                    html += bookBtn;
                                }

                                return <article className="blog-main-content" dangerouslySetInnerHTML={{ __html: html }} />;
                            })()}
                        </div>

                        <aside className="blog-sidebar">
                            <div className="sidebar-card shadow-premium">
                                <h3>About the Author</h3>
                                <div className="author-info">
                                    <div className="author-avatar-large">
                                        {authorDisplay[0]}
                                    </div>
                                    <div className="author-details">
                                        <h4>{authorDisplay}</h4>
                                        <p>{authorBio}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="sidebar-card shadow-premium">
                                <h3>Related Posts</h3>
                                <div className="related-posts-list">
                                    {relatedPosts.map(related => {
                                        const relatedImg = related.image
                                            ? (related.image.startsWith('http') ? related.image : `https://crossindiacruises.com${related.image}`)
                                            : '';
                                        return (
                                        <Link key={related.id} to={`/blog/${related.slug ?? related.id}`} className="related-post-item">
                                            <div className="related-post-img">
                                                <img src={relatedImg || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=160&h=120&fit=crop'} alt={related.title} />
                                            </div>
                                            <div className="related-post-info">
                                                <h4>{related.title}</h4>
                                                <span>{related.date}</span>
                                            </div>
                                        </Link>
                                    );})}
                                </div>
                            </div>

                        </aside>
                    </div>
                    <div style={{ height: '20px' }}></div>
                </section>
            </main>

            <Footer />
        </>
    );
};

export default BlogDetail;
