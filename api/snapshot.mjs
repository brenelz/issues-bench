import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO = process.argv[2] ?? 'solidjs/solid';
const COUNT = Number(process.argv[3] ?? 500);
const [owner, name] = REPO.split('/');

const query = `query($owner:String!,$name:String!,$after:String){
  repository(owner:$owner,name:$name){
    issues(first:25,after:$after,orderBy:{field:CREATED_AT,direction:DESC}){
      pageInfo{hasNextPage endCursor}
      nodes{
        number title state createdAt closedAt body url
        author{login}
        labels(first:10){nodes{name color}}
        comments(first:50){totalCount nodes{id createdAt body author{login}}}
      }
    }
  }
}`;

const issues = [];
let after = null;
while (issues.length < COUNT) {
  const args = ['api', 'graphql', '-f', `query=${query}`, '-f', `owner=${owner}`, '-f', `name=${name}`];
  if (after) args.push('-f', `after=${after}`);
  const page = JSON.parse(execFileSync('gh', args, { maxBuffer: 1 << 28 })).data.repository.issues;
  for (const n of page.nodes)
    issues.push({
      number: n.number,
      title: n.title,
      state: n.state.toLowerCase(),
      createdAt: n.createdAt,
      closedAt: n.closedAt,
      url: n.url,
      author: n.author?.login ?? 'ghost',
      labels: n.labels.nodes,
      body: n.body,
      commentCount: n.comments.totalCount,
      comments: n.comments.nodes.map((c) => ({
        id: c.id,
        createdAt: c.createdAt,
        body: c.body,
        author: c.author?.login ?? 'ghost',
      })),
    });
  if (!page.pageInfo.hasNextPage) break;
  after = page.pageInfo.endCursor;
}

const snapshot = { repo: REPO, takenAt: new Date().toISOString(), issues: issues.slice(0, COUNT) };
writeFileSync(new URL('snapshot.json', import.meta.url), JSON.stringify(snapshot));
console.log(`${snapshot.issues.length} issues from ${REPO}`);
