import { CounterPreview } from "@/components/previews/counter-preview";
import { TodoPreview } from "@/components/previews/todo-preview";
import { BlogPreview } from "@/components/previews/blog-preview";
import { PlaceholderPreview } from "@/components/previews/placeholder-preview";
import { CalculatorPreview } from "@/components/previews/calculator-preview";

export type ExampleApp = {
  id: string;
  name: string;
  code: string;
  component: React.ComponentType;
};

export const examples: ExampleApp[] = [
  {
    id: "counter",
    name: "Counter",
    code: `app = $CounterApp

wl {
  v :: number : count = 0
  fn inc() { count = count + 1 }
}

ws {
  .center { display: grid; place-content: center; text-align: center; gap: 1rem; height: 100%; }
  .btn { padding: 8px 16px; border-radius: 6px; background: '#4F46E5'; color: white; border: none; cursor: pointer; }
}

component Counter() {
  return div.class('center') {
    h2 { text: 'Counter' }
    p { text: \`Clicked \${count} times\` }
    button.class('btn').on('click', inc) { text: 'Click me' }
  }
}

page home {
  return main {
    Counter()
  }
}

start { mount: '#app', page: '/' }`,
    component: CounterPreview,
  },
  {
    id: "todo",
    name: "To-Do List",
    code: `app = $TodoApp

wl {
  v :: array : todos = [
    { id: 1, text: 'Learn Weblingo', completed: true },
    { id: 2, text: 'Build an app', completed: false },
    { id: 3, text: 'Deploy it', completed: false },
  ]
  v :: string : newTodo = ''

  fn handleInput(e) {
    newTodo = e.target.value
  }

  fn addTodo(e) {
    e.preventDefault()
    if (newTodo.trim() == '') return
    todos = todos.concat({ id: Date.now(), text: newTodo, completed: false })
    newTodo = ''
  }

  fn toggleTodo(id) {
    todos = todos.map(todo => {
      if (todo.id == id) {
        return { ...todo, completed: !todo.completed }
      }
      return todo
    })
  }
}

ws {
  .todo-app { max-width: 400px; margin: 2rem auto; font-family: sans-serif; }
  .input { width: 100%; padding: 8px; font-size: 1rem; }
  .todo-item { display: flex; align-items: center; gap: 0.5rem; padding: 8px 0; }
  .completed { text-decoration: line-through; color: #888; }
}

component TodoList() {
  return div.class('todo-app') {
    h1 { text: 'My Todos' }
    form.on('submit', addTodo) {
      input.class('input').on('input', handleInput).value(newTodo).placeholder('What needs to be done?')
    }
    ul {
      for (todo in todos) {
        li.class('todo-item').on('click', () => toggleTodo(todo.id)) {
          span.class(todo.completed ? 'completed' : '') { text: todo.text }
        }
      }
    }
  }
}

page home {
  return TodoList()
}

start { mount: '#app', page: '/' }`,
    component: TodoPreview,
  },
  {
    id: "blog",
    name: "Blog List",
    code: `app = $BlogList

wl {
  c :: string : API_BASE = 'https://jsonplaceholder.typicode.com'
  v :: array : posts = []
  v :: boolean : isLoading = true

  fn fetchPosts = async () => {
    isLoading = true
    let res = await fetch(API_BASE + '/posts?_limit=5')
    posts = await res.json()
    isLoading = false
  }
}

ws {
  .container { padding: 2rem; }
  .post { border: 1px solid #eee; padding: 1rem; margin-bottom: 1rem; border-radius: 8px; }
  .loading { text-align: center; }
}

component PostList() {
  onMount(fetchPosts)

  return div.class('container') {
    h1 { text: 'Latest Posts' }
    if (isLoading) {
      div.class('loading') { text: 'Loading posts...' }
    } else {
      div {
        for (post in posts) {
          div.class('post') {
            h3 { text: post.title }
            p { text: post.body }
          }
        }
      }
    }
  }
}

page home {
  return PostList()
}

start { mount: '#app', page: '/' }`,
    component: BlogPreview,
  },
  {
    id: "calculator",
    name: "Calculator",
    code: `app = $CalculatorApp

wl {
  v :: string : input = ""
  v :: string : result = ""

  fn handleButton(value) {
    input = input + value
  }

  fn calculate() {
    // This is a simplified eval. In a real app, use a safe math library.
    try {
      result = eval(input)
    } catch (e) {
      result = "Error"
    }
  }

  fn clear() {
    input = ""
    result = ""
  }
}

ws {
  .calculator { width: 250px; margin: 2rem auto; border: 1px solid #ccc; border-radius: 8px; padding: 1rem; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
  .display { background: #f0f0f0; padding: 10px; border-radius: 4px; text-align: right; font-size: 1.5rem; min-height: 50px; }
  .buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 1rem; }
  .btn { padding: 15px; font-size: 1rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; }
  .btn:hover { background: #e0e0e0; }
  .operator { background: #f0ad4e; color: white; }
  .equal { background: #5cb85c; color: white; grid-column: span 2; }
}

component Calculator() {
  return div.class('calculator') {
    div.class('display') { text: input || "0" }
    div.class('buttons') {
      button.class('btn').on('click', () => handleButton('7')) { text: '7' }
      button.class('btn').on('click', () => handleButton('8')) { text: '8' }
      button.class('btn').on('click', () => handleButton('9')) { text: '9' }
      button.class('btn operator').on('click', () => handleButton('/')) { text: '/' }
      
      button.class('btn').on('click', () => handleButton('4')) { text: '4' }
      button.class('btn').on('click', () => handleButton('5')) { text: '5' }
      button.class('btn').on('click', () => handleButton('6')) { text: '6' }
      button.class('btn operator').on('click', () => handleButton('*')) { text: '*' }

      button.class('btn').on('click', () => handleButton('1')) { text: '1' }
      button.class('btn').on('click', () => handleButton('2')) { text: '2' }
      button.class('btn').on('click', () => handleButton('3')) { text: '3' }
      button.class('btn operator').on('click', () => handleButton('-')) { text: '-' }

      button.class('btn').on('click', () => handleButton('0')) { text: '0' }
      button.class('btn').on('click', () => handleButton('.')) { text: '.' }
      button.class('btn operator').on('click', () => handleButton('+')) { text: '+' }
      button.class('btn').on('click', clear) { text: 'C' }

      button.class('btn equal').on('click', calculate) { text: '=' }
    }
  }
}

page home {
  return Calculator()
}

start { mount: '#app', page: '/' }
`,
    component: CalculatorPreview,
  }
];

export const placeholderApp: ExampleApp = {
    id: "placeholder",
    name: "Custom Code",
    code: `app = $ProfileCardApp

wl {
  v :: object : user = {
    name: 'Alex Doe',
    title: 'Software Engineer',
    avatar: 'https://picsum.photos/seed/p/120/120',
    bio: 'Loves coding, hiking, and exploring new technologies.'
  }
}

ws {
  .profile-card {
    font-family: sans-serif;
    border: 1px solid #ddd;
    border-radius: 12px;
    padding: 24px;
    max-width: 320px;
    margin: 2rem auto;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    text-align: center;
  }
  .avatar {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    margin-bottom: 16px;
  }
  .name {
    font-size: 1.5rem;
    font-weight: 600;
    margin: 0;
  }
  .title {
    font-size: 1rem;
    color: #555;
    margin-top: 4px;
  }
  .bio {
    font-size: 0.9rem;
    color: #777;
    margin-top: 16px;
  }
}

component ProfileCard() {
  return div.class('profile-card') {
    img.class('avatar').src(user.avatar)
    h2.class('name') { text: user.name }
    p.class('title') { text: user.title }
    p.class('bio') { text: user.bio }
  }
}

page home {
  return ProfileCard()
}

start { mount: '#app', page: '/' }
`,
    component: PlaceholderPreview
};
