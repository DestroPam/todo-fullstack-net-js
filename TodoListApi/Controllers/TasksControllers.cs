using Microsoft.AspNetCore.Mvc;
using TodoListApi.Data;
using Microsoft.EntityFrameworkCore;
using TodoListApi.Models;


namespace TodoListApi.Controllers
{
    [Route("api/tasks")]
    [ApiController]
    public class TasksControllers : ControllerBase
    {
        private readonly TodoDbContext _context;

        public TasksControllers(TodoDbContext context)
        {
            _context = context;
        }

        // GET: api/tasks — список всех задач
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TodoItem>>> GetTasks()
        {
            return await _context.TodoItems.OrderBy(t => t.CreatedAt).ToListAsync();
        }

        // GET: api/tasks/5 — одна задача по id
        [HttpGet("{id}")]
        public async Task<ActionResult<TodoItem>> GetTask(int id)
        {
            var task = await _context.TodoItems.FindAsync(id);
            if (task == null) return NotFound();
            return task;
        }

        //POST: api/tasks
        [HttpPost]
        public async Task<ActionResult<TodoItem>> CreateTask(TodoItem task)
        {
            task.CreatedAt = DateTime.UtcNow;
            _context.TodoItems.Add(task);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
        }

        // PUT: api/tasks/5
        [HttpPut("id")]
        public async Task<IActionResult> UpdateTask(int id, TodoItem task)
        {
            if (id != task.Id) return BadRequest();

            var exitingTask = await _context.TodoItems.FindAsync(id);
            if (exitingTask == null) return NotFound();

            exitingTask.isCompleted = task.isCompleted;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/tasks/5
        [HttpDelete("id")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.TodoItems.FindAsync($"{id}");
            if (task == null) return NotFound();

            _context.TodoItems.Remove(task);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
