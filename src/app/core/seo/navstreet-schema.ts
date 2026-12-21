const SITE = 'https://navstreet.com/';
const ORGANIZATION = `${SITE}#organization`;
const WEBSITE = `${SITE}#website`;
const SERVICE = `${SITE}#fsbo-listing-service`;

type SchemaNode = Record<string, unknown>;
type Question = { question: string; answer: string };

export function navstreetSchema(
  path: string,
  name: string,
  description: string,
  options: { service?: boolean; questions?: readonly Question[]; calculators?: readonly { title: string; route: string }[]; listings?: readonly { id: string; title: string }[]; stateName?: string } = {}
): SchemaNode {
  const url = new URL(path, SITE).href;
  const pageId = `${url}#webpage`;
  const graph: SchemaNode[] = [
    { '@type': 'Organization', '@id': ORGANIZATION, name: 'NavStreet', url: SITE },
    { '@type': 'WebSite', '@id': WEBSITE, name: 'NavStreet', url: SITE, publisher: { '@id': ORGANIZATION }, inLanguage: 'en-US' }
  ];
  const page: SchemaNode = {
    '@type': options.questions ? 'FAQPage' : (options.calculators || options.listings) ? 'CollectionPage' : 'WebPage',
    '@id': pageId, url, name, description, inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE }, publisher: { '@id': ORGANIZATION }
  };
  if (path !== '/') {
    page['breadcrumb'] = { '@id': `${url}#breadcrumb` };
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name, item: url }
    ] });
  }
  if (options.service) {
    page['mainEntity'] = { '@id': SERVICE };
    graph.push({
      '@type': 'Service', '@id': SERVICE, name: 'For Sale by Owner Property Listing',
      serviceType: 'FSBO property listing and marketplace access',
      description: 'Property marketing, direct buyer communication, showing scheduling and purchase offer tools where supported.',
      provider: { '@id': ORGANIZATION }, url: `${SITE}pricing/`,
      offers: { '@type': 'Offer', '@id': `${SITE}#standard-listing-offer`, price: '49.00', priceCurrency: 'USD', url: `${SITE}pricing/`, description: 'One-time standard property listing fee.' }
    });
  }
  if (options.questions) {
    page['mainEntity'] = options.questions.map(q => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } }));
  }
  if (options.calculators) {
    page['mainEntity'] = { '@type': 'ItemList', itemListElement: options.calculators.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.title, url: new URL(c.route.replace(/\/+$/, '') + '/', SITE).href })) };
  }
  if (options.stateName) {
    page['about'] = { '@type': 'State', name: options.stateName, containedInPlace: { '@type': 'Country', name: 'United States' } };
  }
  if (options.listings?.length) {
    page['mainEntity'] = {
      '@type': 'ItemList',
      itemListElement: options.listings.map((listing, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: { '@type': 'RealEstateListing', name: listing.title, url: new URL(`listings/${encodeURIComponent(listing.id)}/`, SITE).href }
      }))
    };
  }
  graph.push(page);
  return { '@context': 'https://schema.org', '@graph': graph };
}
