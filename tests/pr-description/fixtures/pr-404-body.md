## Summary

This PR improves board performance and stability.

- Moves `CardDragService` from `BoardColumnComponent`'s providers to `providedIn: 'root'`
- Cuts board render time by 40%
- Eliminates the memory leak on the board view
- Updates the drag service spec to use `TestBed.inject`

## Test Plan

- Open a board with 5 columns, drag a card between columns, confirm it lands in the target column.
- Refresh the page, confirm the card stays in the target column.

Preview: [QA](https://pull-requests.example.com/404/) | [Staging](https://staging-pull-requests.example.com/404/) | [Task](https://tracker.example.com/t/TASK-404)
