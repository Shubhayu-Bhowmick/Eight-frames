import random

random.seed(0)

# Hidden rule: y = 3x + 2, plus noise. The model does not know this.
xs = [random.uniform(-1, 1) for _ in range(50)]
ys = [3 * x + 2 + random.gauss(0, 0.2) for x in xs]
n = len(xs)

w, b = 0.0, 0.0   # parameters start at a bad guess
lr = 0.1          # learning rate: how big each step is

for step in range(201):
    preds = ...       # 1. predict: w * x + b for every x in xs
    errs = [p - y for p, y in zip(preds, ys)]
    loss = ...        # 2. measure the loss: the average of each error squared
    grad_w = ...      # 3. gradient for w: 2 * average of (error * x)
    grad_b = ...      #    gradient for b: 2 * average of error
    w -= ...          # 4. step w downhill: learning rate times its gradient
    b -= ...          #    and the same for b
    if step % 40 == 0:
        print(f"step {step:3d}  loss={loss:.4f}  w={w:.3f}  b={b:.3f}")

print(f"learned w={w:.2f}, b={b:.2f} (hidden rule: 3, 2)")
