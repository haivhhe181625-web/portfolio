import { h, hydrate } from 'preact';
import { Portfolio } from './portfolio.generated.js';

const parse = () => {
  const m = location.hash.match(/^#\/(trait|film|scene)\/(\d)$/);
  const max = { trait: 4, film: 3, scene: 4 };
  return m && +m[2] >= 1 && +m[2] <= max[m[1]] ? { view: m[1], i: m[2] - 1 } : { view: 'home', i: 0 };
};
const hashOf = (s) => (s.view === 'home' ? '' : `#/${s.view}/${s.i + 1}`);

// Gives every screen its own address, so the browser's Back button works.
class App extends Portfolio {
  componentDidMount() {
    this.at = hashOf(parse());
    if (this.at) this.jump();
    this.onPop = () => this.jump();
    addEventListener('popstate', this.onPop);
  }
  jump() {
    const to = parse(), same = to.view === this.state.view && to.i === this.state.i;
    this.at = hashOf(to);
    if (same) return;
    this.timers.splice(0).forEach(clearTimeout);
    if (this.onKey) this.release();
    this.setState({ ...to, clip: -1, cut: false, phase: to.view === 'home' ? 'home' : 'open' });
    if (to.view !== 'home') { scrollTo(0, 0); this.focusTitle(); }
  }
  componentDidUpdate() {
    document.documentElement.lang = this.state.en ? 'en' : 'vi';
    const now = hashOf(this.state);
    if (now === this.at) return;
    this.at = now;
    history.pushState(null, '', now || location.pathname + location.search);
  }
  componentWillUnmount() { super.componentWillUnmount(); removeEventListener('popstate', this.onPop); }
}

hydrate(h(App), document.getElementById('app'));
