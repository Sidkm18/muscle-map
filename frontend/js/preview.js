// Static deployment only. Never request credentials, send form data, or create an account.
(() => {
  if (!window.MuscleMap?.preview) return;
  const page = document.body.dataset.page;
  const main = document.querySelector('main');
  const source = 'https://github.com/Sidkm18/muscle-map';
  const views = {
    profile: ['Training profile', 'Alex Morgan', 'A sample profile with a week of training history. Explore the log or change the sample preferences.'],
    'profile-edit': ['Demo profile', 'Edit preferences', 'Pick a goal and a training schedule for Alex. Changes stay in this tab.'],
    onboarding: ['Training setup', 'Plan a week', 'Try setting up a training schedule for Alex, our fictional member.'],
    login: ['Account preview', 'Meet Alex.', 'See what a training profile looks like with a week of workouts already filled in. The public demo uses fictional data and needs no login.'],
    register: ['Account preview', 'Start with a goal.', 'Try the setup flow for a fictional member. You can change the sample profile without creating an account.'],
    connect: ['Community demo', 'On the gym floor', 'Three sample posts from training partners. Try cheering them on or borrow an idea for your next session.'],
    contact: ['Help & feedback', 'Training desk', 'Find a quick answer or send feedback through the project’s public issue tracker.'],
    privacy: ['Demo guide', 'Privacy', 'What happens to information in this public demo.'],
    terms: ['Demo guide', 'Terms of use', 'This is a student software project. The demo is free to explore.'],
  };
  const [label, title, lead] = views[page];
  main.hidden = false;
  main.className = 'container preview-main';
  document.title = 'MuscleMap · ' + label + ' · ' + title;
  const intro = `<div class="mm-intro"><span class="badge">${label}</span><h1 class="page-title">${title}</h1><p class="lead">${lead}</p></div>`;
  const profileLink = '<a class="button button-primary" href="./profile.html">Explore Alex’s profile ↗</a>';
  const key = 'mm-preview-preferences';
  const goals = ['Build strength', 'Train consistently', 'Try new movements'];
  const schedules = ['2 days', '3 days', '4 days'];
  let prefs = {};
  try { prefs = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
  const goal = goals.includes(prefs.goal) ? prefs.goal : goals[0];
  const schedule = schedules.includes(prefs.schedule) ? prefs.schedule : schedules[1];
  if (page === 'login' || page === 'register') {
    const setup = '<a class="button button-outline" href="./onboarding.html">Choose preferences ↗</a>';
    main.innerHTML = `<section class="mm-split"><div>${intro}
      <div class="mm-actions">${page === 'register' ? setup + profileLink : profileLink + setup}</div>
      <p class="muted">Accounts in the full app use PHP sessions and a MySQL database. <a class="primary-text" href="./about.html">Learn more ↗</a></p></div>
      <img class="mm-image" alt="Strength training equipment" src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=900"></section>`;
  }
  if (page === 'profile') {
    main.innerHTML = `<section class="mm-profile"><div>${intro}<a class="button button-outline" href="./profile-edit.html">Edit preferences</a></div>
      <aside class="mm-stat"><span>Weekly goal</span><strong>${schedule}</strong>${goal}</aside></section>
      <h2>Last week</h2><div class="mm-columns">${[['Monday','Upper body','36 min','chest'],['Wednesday','Leg day','42 min','legs'],['Friday','Back & arms','30 min','back']].map(([day,name,time,muscle]) =>
        `<a href="./exercises.html?muscle=${muscle}"><span>${day} · ${time}</span><h3>${name}</h3><p>Find similar exercises ↗</p></a>`).join('')}</div>
      <div class="mm-actions"><a class="button button-primary" href="./exercises.html">Build a workout ↗</a><a class="button button-outline" href="./connect.html">View community ↗</a></div>`;
  }
  if (page === 'onboarding' || page === 'profile-edit') {
    const fields = (name,items,current) => items.map(item=>`<label><input type="radio" name="${name}" value="${item}" ${item===current?'checked':''}> ${item}</label>`).join('');
    main.innerHTML = `${intro}<form class="mm-settings">
      <div class="grid-2"><fieldset><legend>Focus</legend>${fields('goal',goals,goal)}</fieldset>
      <fieldset><legend>Days per week</legend>${fields('schedule',schedules,schedule)}</fieldset></div>
      <div class="mm-actions"><button type="submit" class="button button-primary">Save demo preferences</button>
      <a href="./profile.html" class="button button-outline">Cancel</a></div><p role="status"></p></form>`;
    main.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      try {
        sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(new FormData(e.target))));
        location.assign('./profile.html');
      } catch {
        main.querySelector('[role="status"]').textContent='Enable session storage to save these preferences.';
      }
    });
  }
  if (page === 'connect') {
    const posts = [
      ['Jo','Back day','The cable station was busy, so I swapped in a dumbbell row and kept the rest of the session the same.','back'],
      ['Rae','Twenty minutes','I picked two leg exercises and used the timer to squeeze a session in between classes.','legs'],
      ['Dev','A little progress','I added a rep to my usual bench sets. The calculator showed how much that small change added up to.','chest']
    ];
    main.innerHTML = `${intro}<div class="mm-columns">${posts.map(([name,topic,text,muscle]) =>
      `<article><span>${name} · Sample post</span><h3>${topic}</h3><p>${text}</p>
        <div class="mm-actions"><button type="button" class="pill" aria-pressed="false">Cheer +</button>
        <a href="./exercises.html?muscle=${muscle}">See exercises ↗</a></div></article>`).join('')}</div>`;
    main.querySelectorAll('.pill').forEach(button => button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed',String(pressed));
      button.classList.toggle('active',pressed);
      button.textContent=pressed?'Cheered ✓':'Cheer +';
    }));
  }
  const articles = {
    contact: [
      ['How do I make a workout?', 'Choose Exercises, select a muscle group, add a move and choose Start workout. You can change sets and reps in the timer panel.'],
      ['Where are my sets saved?', 'The workout builder saves the exercise queue in this browser. Calculator entries clear when you refresh the page.'],
      ['Can I create a real account?', 'The public site runs without the account server. Explore the demo profile to try sample preferences.']
    ],
    privacy: [
      ['Training tools', 'Your workout queue, timer state, saved plans and theme are stored locally in this browser. Calculator entries last until you leave or refresh.'],
      ['Sample profile', 'Profile choices last in this tab. The public demo does not ask for a name, email or password. Clear site data in your browser to remove local entries.'],
      ['External services', 'The website is hosted by Vercel. Fonts and photographs load from Google Fonts and Unsplash. These services receive ordinary browser requests. GitHub links open public project pages.']
    ],
    terms: [
      ['Sample content', 'Member activity, community posts and prices illustrate the full project. The public demo cannot create an account, send a post or take a payment.'],
      ['Training tools', 'The figures show how the calculator works. They are estimates and are not personal training or medical advice.'],
      ['Using the demo', 'Use fictional examples. Avoid sharing private information in public project issues.']
    ]
  };
  if (articles[page]) {
    main.innerHTML = `<section class="mm-reading">${intro}${articles[page].map(([heading,body])=>`<article><h2>${heading}</h2><p>${body}</p></article>`).join('')}
    <div class="mm-actions"><a class="button button-primary" href="./exercises.html">Browse exercises ↗</a>
    <a class="button button-outline" href="${source}/issues">Project issues ↗</a></div></section>`;
  }
})();
