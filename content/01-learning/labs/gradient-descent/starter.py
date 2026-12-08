import numpy as np

rng = np.random.default_rng(0)

# Hidden rule: y = 3x + 2, plus noise. The model does not know this.
x = rng.uniform(-1, 1, 50)
y = 3 * x + 2 + rng.normal(0, 0.2, 50)

w, b = 0.0, 0.0   # parameters start at a bad guess
lr = 0.1          # learning rate: how big each step is

for step in range(201):
    pred = ...        # 1. predict with w and b
    err = pred - y
    loss = ...        # 2. measure the loss: the mean of the squared error
    grad_w = ...      # 3. gradient for w: 2 * mean(err * x)
    grad_b = ...      #    gradient for b: 2 * mean(err)
    w -= ...          # 4. step w downhill: learning rate times its gradient
    b -= ...          #    and the same for b
    if step % 40 == 0:
        print(f"step {step:3d}  loss={loss:.4f}  w={w:.3f}  b={b:.3f}")

print(f"learned w={w:.2f}, b={b:.2f} (hidden rule: 3, 2)")
